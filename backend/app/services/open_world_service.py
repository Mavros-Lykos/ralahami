"""Open-world Sri Lankan .gov.lk grounding & dynamic GenUI synthesis for arbitrary workloads."""

import json
import re
import uuid
from typing import Optional
from urllib.parse import urlparse
from pydantic import BaseModel, Field

from app.agents.prompts import RALAHAMI_BASE_PROMPT, get_language_instruction
from app.schemas.civic import (
    HealthStatus,
    LanguageCode,
    OfficialContact,
    ProcessStep,
    TrapWarning,
)
from app.schemas.genui import (
    EvidenceLevel,
    FollowUpSuggestionsPayload,
    GoogleReviewInsight,
    JourneyPlannerPayload,
    OfficialLinksPayload,
    ReadinessPassPayload,
    TimeAndReviewsPayload,
    TimeBlockItem,
    TrapAlertPayload,
)
from app.services.model_orchestrator import ModelTier, model_orchestrator
from app.services.official_http import fetch_official
from app.services.source_conflict import detect_search_fee_inconsistency

_VERIFY = "Verify on the official page"
_FEE_CONFLICT_MSG = "Official pages disagree. Use the source links. There is no single fee."
_PHONE_RE = re.compile(r"(?:\+94[\s-]?)?(?:0\d{2}[\s-]?\d{3}[\s-]?\d{4}|0\d{9}|1\d{3})\b")

_EVIDENCE_NOTES = {
    EvidenceLevel.SEARCH_GROUNDED: (
        "Search-grounded. Confirm the fee and the phone on the cited page before you travel."
    ),
    EvidenceLevel.UNKNOWN: (
        "Not an audited file. Do not travel on a guessed fee or phone number."
    ),
}


class DynamicStepSchema(BaseModel):
    step_number: int
    title: str
    department: str
    location: str
    maps_query: str
    estimated_time: str
    fee_lkr: str
    required_documents: list[str]
    instructions: str
    appointment_required: bool = False
    appointment_url: Optional[str] = None
    working_hours: str = "Mon–Fri, 8:30 AM – 4:15 PM (Public Holidays Closed)"


class DynamicTrapSchema(BaseModel):
    title: str
    severity: str = "medium"
    description: str
    workaround: str
    department: str


class DynamicContactSchema(BaseModel):
    label: str
    url: Optional[str] = None
    phone: Optional[str] = None
    carrier_note: Optional[str] = None


class DynamicTimeBlockSchema(BaseModel):
    phase: str
    duration: str
    percent: int = Field(default=25, ge=5, le=100)
    tip: str


class DynamicReviewInsightSchema(BaseModel):
    place_name: str
    typical_wait: str
    best_time_to_go: str
    review_takeaways: list[str]


class DynamicCivicPlan(BaseModel):
    """Structured GenUI synthesis schema for ANY Sri Lankan government workload."""

    service_slug: str = Field(description="Kebab-case slug, e.g. 'company-registration-roc' or 'epf-claim'")
    service_title: str
    ralahami_intro: str
    total_estimated_time: str
    estimated_cost: str
    recommended_arrival: str = "8:00 AM – 8:30 AM (check online portal first)"
    time_blocks: list[DynamicTimeBlockSchema] = Field(default_factory=list)
    google_reviews: list[DynamicReviewInsightSchema] = Field(default_factory=list)
    steps: list[DynamicStepSchema]
    traps: list[DynamicTrapSchema]
    contacts: list[DynamicContactSchema]
    follow_up_questions: list[str]


def normalize_intent(query: str) -> str:
    words = re.findall(r"[a-z0-9]{3,}", query.lower())
    return " ".join(sorted(set(words))) or query.strip().lower()


_FILE_URL = re.compile(r"\.(pdf|jpe?g|png|gif|webp|zip|docx?)(?:$|\?)", re.IGNORECASE)


def is_document_url(url: str) -> bool:
    return bool(_FILE_URL.search(url or ""))


def is_gov_lk_url(url: str) -> bool:
    """Search citations must be Sri Lankan government hosts. Contact-list hosts are not enough."""
    host = (urlparse(url).hostname or "").lower()
    return host == "gov.lk" or host.endswith(".gov.lk")


def is_official_lookup_url(url: str) -> bool:
    """Allow .gov.lk pages, and official department hosts already used by the checked files."""
    from app.services.official_http import host_is_allowed

    if not host_is_allowed(url):
        return False
    host = (urlparse(url).hostname or "").lower()
    if host == "gov.lk" or host.endswith(".gov.lk"):
        return True
    return host.endswith(".lk")


def official_search_citations(citations: list[dict]) -> list[dict]:
    kept = []
    for item in citations:
        url = item.get("url") or ""
        if is_official_lookup_url(url) and not is_document_url(url) and not any(mark in url for mark in (" ", "]", "(")):
            kept.append(item)
    return kept


_GOV_URL = re.compile(r"https?://[a-z0-9.-]*\.gov\.lk[^\s)\"'<>]*", re.IGNORECASE)


def gov_urls_named_in_research(text: str) -> list[dict]:
    """Official hosts written in the search result, when grounding uses a redirect wrapper."""
    found: list[dict] = []
    seen: set[str] = set()
    for raw in _GOV_URL.findall(text or ""):
        url = raw.rstrip(".,;")
        if url in seen or not is_official_lookup_url(url) or is_document_url(url):
            continue
        seen.add(url)
        host = urlparse(url).hostname or url
        found.append({"title": host, "url": url})
    return found


def citations_from_grounding(response: object) -> list[dict]:
    """Citations come from grounding metadata, never from URLs written in the prose."""
    found: list[dict] = []
    candidates = getattr(response, "candidates", None) or []
    if not candidates:
        return found
    meta = getattr(candidates[0], "grounding_metadata", None)
    for chunk in getattr(meta, "grounding_chunks", None) or []:
        web = getattr(chunk, "web", None)
        uri = getattr(web, "uri", None) if web else None
        if not uri:
            continue
        found.append({"title": getattr(web, "title", None) or uri, "url": uri})
    return found


def _digits(value: str) -> str:
    return re.sub(r"\D", "", value or "")


def _number_is_supported(number: str, blob: str) -> bool:
    digits = _digits(number)
    return bool(digits) and digits in _digits(blob)


def _scrub_text(text: str, blob: str) -> str:
    def replace_phone(match: re.Match[str]) -> str:
        if _number_is_supported(match.group(0), blob):
            return match.group(0)
        return "the official page"

    return _PHONE_RE.sub(replace_phone, text)


def scrub_plan(plan: DynamicCivicPlan, grounded_text: str, citations: list[dict]) -> DynamicCivicPlan:
    """Drop a phone, fee, or URL that the tool result did not contain."""
    blob = " ".join([grounded_text, *[item.get("url", "") for item in citations]])
    allowed_urls = {item.get("url") for item in citations if item.get("url")}

    def keep_url(url: Optional[str]) -> Optional[str]:
        if not url:
            return None
        if is_document_url(url) or any(mark in url for mark in (" ", "]", "(", ")")):
            return None
        if url in allowed_urls or url in grounded_text:
            return url
        return None

    def keep_fee(fee: str) -> str:
        text = fee or ""
        numbers = re.findall(r"\d[\d,]*", text)
        if any(not _number_is_supported(number, blob) for number in numbers):
            return _VERIFY
        free_claim = re.search(r"\b(free|nil|no fee|no charge|without charge|gratis)\b", text.lower())
        if free_claim and not re.search(
            r"\b(free|nil|no fee|no charge|without charge|gratis)\b", blob.lower()
        ):
            return _VERIFY
        return text or _VERIFY

    steps = []
    for step in plan.steps:
        steps.append(
            step.model_copy(
                update={
                    "fee_lkr": keep_fee(step.fee_lkr),
                    "instructions": _scrub_text(step.instructions, blob),
                    "appointment_url": keep_url(step.appointment_url),
                }
            )
        )
    contacts = []
    for contact in plan.contacts:
        phone = contact.phone if contact.phone and _number_is_supported(contact.phone, blob) else None
        contacts.append(contact.model_copy(update={"phone": phone, "url": keep_url(contact.url)}))
    return plan.model_copy(
        update={
            "estimated_cost": keep_fee(plan.estimated_cost),
            "steps": steps,
            "contacts": contacts,
            "ralahami_intro": _scrub_text(plan.ralahami_intro, blob),
        }
    )


_STOP = {
    "how", "should", "the", "and", "for", "with", "from", "this", "that", "have",
    "what", "when", "where", "take", "get", "sri", "lanka", "lankan", "does",
    "can", "you", "need", "want", "please", "about",
}
_GENERIC = {
    "year", "years", "eligible", "eligibility", "number", "numbers", "apply",
    "application", "applications", "online", "status", "copy", "copies",
    "certificate", "certificates", "licence", "license", "renew", "renewal",
    "office", "offices", "government", "service", "services", "form", "forms",
    "fee", "fees", "cost", "document", "documents", "register", "registration",
    "new", "lost", "help", "information", "page", "home", "about", "contact",
}
_EXPAND = {
    "tin": ("taxpayer", "identification", "tax"),
    "vat": ("value", "added", "tax"),
    "nic": ("identity", "card"),
    "o/l": ("ordinary",),
    "a/l": ("advanced",),
}


def _tokens(text: str) -> set[str]:
    lowered = (text or "").lower()
    found = {word for word in re.findall(r"[a-z0-9]{3,}", lowered) if word not in _STOP}
    found.update(re.findall(r"\b[aol]/l\b", lowered))
    return found


def _distinctive_tokens(query: str) -> set[str]:
    wanted = _tokens(query)
    expanded: set[str] = set()
    for token in wanted:
        expanded.update(
            word for word in _EXPAND.get(token, ()) if word not in {"tax", "card", "added", "value"}
        )
    return {word for word in wanted | expanded if word not in _GENERIC}


_PROCESS = {
    "correction": ("correction", "correct"),
    "correct": ("correction", "correct"),
    "registration": ("registration", "register", "registered"),
    "register": ("registration", "register", "registered"),
    "renewal": ("renewal", "renew"),
    "withdrawal": ("withdrawal", "withdraw"),
    "attestation": ("attestation", "attested", "attest"),
}


def unread_page_fits_query(query: str, item: dict) -> bool:
    """Cite an unread page only when its address or title names the asked service."""
    distinctive = _distinctive_tokens(query)
    if not distinctive:
        return False
    path = str(item.get("url") or "").replace("-", " ").replace("_", " ").replace("/", " ").replace(".", " ")
    hay = _tokens(f"{item.get('title') or ''} {path}")
    return bool(distinctive & hay)


def page_supports_query(query: str, page_text: str, url: str = "") -> bool:
    """Keep an official page only when it shares a distinctive word from the question."""
    distinctive = _distinctive_tokens(query)
    if not distinctive:
        return False
    path = (url or "").replace("-", " ").replace("_", " ").replace("/", " ").replace(".", " ")
    hay = _tokens(f"{page_text} {path}")
    if not (distinctive & hay):
        return False
    text_tokens = _tokens(page_text)
    for word in _tokens(query):
        needed = _PROCESS.get(word)
        if needed and not (set(needed) & text_tokens):
            return False
    return True


def _link_overlap(query: str, label: str, url: str) -> int:
    wanted = _tokens(query)
    hay = _tokens(f"{label} {url.replace('-', ' ').replace('_', ' ').replace('/', ' ')}")
    hits = 0
    for word in wanted:
        if word in hay or any(
            len(word) >= 5 and len(item) >= 5 and (item.startswith(word) or word.startswith(item))
            for item in hay
        ):
            hits += 1
    return hits


def _urls_from_model_text(text: str) -> list[str]:
    found: list[str] = []
    for raw in re.findall(r"https?://[^\s\"'<>]+", text or ""):
        url = raw.rstrip(".,);]")
        if is_official_lookup_url(url) and url not in found:
            found.append(url)
    return found[:3]


def _link_looks_relevant(query: str, label: str, url: str) -> bool:
    wanted = _distinctive_tokens(query) | {word for word in _tokens(query) if word in _PROCESS}
    hay = _tokens(f"{label} {url.replace('-', ' ').replace('_', ' ').replace('/', ' ')}")
    for word in wanted:
        if word in hay:
            return True
        if len(word) >= 5 and any(len(item) >= 5 and (item.startswith(word) or word.startswith(item)) for item in hay):
            return True
    return False


async def _propose_official_urls(
    query: str,
    skip: list[str] | None = None,
    current_site: bool = False,
) -> list[str]:
    from google.genai import types

    skipped = skip or []
    avoid = ""
    if skipped:
        avoid = "Do not repeat these URLs: " + ", ".join(skipped[:8]) + ". "
    if current_site:
        avoid += (
            "Those pages could not be read or did not describe this service. "
            "Name the current official .gov.lk site of the office responsible, including a host that is in use now. "
        )
    try:
        proposed, _ = await model_orchestrator.generate_with_fallback(
            tier=ModelTier.LITE,
            contents=(
                f"Citizen question: {query}\n"
                "Return JSON only: {\"urls\": [\"https://...\"]}\n"
                "List up to 3 official Sri Lankan government URLs on a .gov.lk host "
                "that describe this service, not only a portal home page. "
                f"{avoid}"
                "Do not invent a fee. Do not include a non-government URL."
            ),
            config=types.GenerateContentConfig(
                temperature=0,
                max_output_tokens=320,
                response_mime_type="application/json",
            ),
        )
        raw = proposed.text or ""
    except Exception:
        return []

    urls = _urls_from_model_text(raw)
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, dict):
            for item in parsed.get("urls") or []:
                url = str(item).strip()
                if is_official_lookup_url(url) and url not in urls:
                    urls.append(url)
    except json.JSONDecodeError:
        pass
    return [url for url in urls if url not in skipped][:3]


def _site_home(url: str) -> str:
    parsed = urlparse(url)
    if not parsed.scheme or not parsed.netloc:
        return ""
    return f"{parsed.scheme}://{parsed.netloc}/"


def _language_link(label: str, url: str) -> bool:
    text = f"{label} {url}".lower()
    return "english" in text or "lang=en" in text


async def research_from_official_pages(query: str) -> tuple[str, list[dict]]:
    """When search grounding is unavailable, open official pages and read which office they name."""
    urls = await _propose_official_urls(query)
    if not urls:
        urls = await _propose_official_urls(query)

    pages: list[dict] = []
    citations: list[dict] = []
    unread: list[dict] = []
    seen: set[str] = set()

    async def consider(url: str, follow: bool) -> None:
        url = (url or "").split("#", 1)[0]
        if not url or url in seen or len(seen) >= 14 or len(pages) >= 4:
            return
        if is_document_url(url):
            return
        seen.add(url)
        fetched = await fetch_official(url, timeout=6.0)
        text = str(fetched.get("text") or "")
        final_url = str(fetched.get("final_url") or url)
        title = str(fetched.get("title") or final_url)
        content_type = str(fetched.get("content_type") or "").lower()
        failed = (
            fetched.get("status") in {"unreachable", "rejected"}
            or not text
            or (fetched.get("http_code") and int(fetched["http_code"]) >= 400)
            or "maintenance" in title.lower()
            or text.lstrip().startswith("%PDF")
            or ("html" not in content_type and "text/" not in content_type and content_type != "")
        )
        if failed:
            missing = fetched.get("http_code") == 404 or "not found" in title.lower()
            if is_official_lookup_url(url) and not missing:
                candidate = {
                    "title": title or urlparse_host(url),
                    "url": final_url if is_official_lookup_url(final_url) else url,
                }
                if unread_page_fits_query(query, candidate) or unread_page_fits_query(
                    query, {"title": title, "url": url}
                ):
                    unread.append(candidate)
            home = _site_home(url)
            if follow and home and home.rstrip("/") != url.rstrip("/"):
                await consider(home, True)
            return
        if not is_official_lookup_url(final_url):
            return
        if follow:
            links = list(fetched.get("links") or [])

            def _link_rank(link: dict) -> tuple:
                href = str(link.get("url") or "").lower()
                label = str(link.get("label") or "")
                english = 0 if ("/en/" in href or "lang=en" in href or _language_link(label, href)) else 1
                overlap = _link_overlap(query, label, href)
                extra = len(_tokens(href.replace("-", " ").replace("/", " ")) - _tokens(query) - _GENERIC - {"registration", "register"})
                return (english, -overlap, extra)

            links.sort(key=_link_rank)
            for link in links:
                href = str(link.get("url") or "")
                label = str(link.get("label") or "")
                if _link_looks_relevant(query, label, href) or _language_link(label, href):
                    await consider(href, True)
        if page_supports_query(query, f"{title} {text}", final_url):
            pages.append({"title": title, "url": final_url, "text": text[:2500]})
            citations.append({"title": title, "url": final_url})
            return

    async def read_urls(candidates: list[str]) -> None:
        for url in candidates:
            await consider(url, True)
            if len(pages) >= 4:
                return

    await read_urls(urls)
    if not pages:
        alternates = await _propose_official_urls(query, skip=list(seen) + urls, current_site=True)
        await read_urls(alternates)
    if pages:
        def _page_score(page: dict) -> tuple:
            overlap = _link_overlap(query, str(page.get("title") or ""), str(page.get("url") or ""))
            extra = len(
                _tokens(str(page.get("url") or "").replace("-", " ").replace("/", " "))
                - _tokens(query)
                - _GENERIC
                - {"registration", "register"}
            )
            english = 0 if "/en/" in str(page.get("url") or "") or "lang=en" in str(page.get("url") or "") else 1
            return (-overlap, extra, english)

        pages.sort(key=_page_score)
        best = pages[0]
        research = "PAGE_READ\n" + f"{best['title']}\n{best['url']}\n{best['text']}"
        return research[:8000], [{"title": best["title"], "url": best["url"]}]
    if unread:
        return "UNREAD_OFFICIAL_PAGE", unread[:3]
    return "", []


def _clean_citations(citations: list[dict]) -> list[dict]:
    cleaned: list[dict] = []
    seen: set[str] = set()
    for item in citations:
        url = str(item.get("url") or "")
        if not url or url in seen:
            continue
        if not is_official_lookup_url(url) or is_document_url(url):
            continue
        if any(mark in url for mark in (" ", "]", "(", ")")):
            continue
        seen.add(url)
        cleaned.append(item)
    return cleaned


def _without_hotline(value: str) -> str:
    return re.sub(r"\b1919\b", "the official page", value or "")


def _clean_plan_urls(plan: DynamicCivicPlan) -> DynamicCivicPlan:
    plan = plan.model_copy(
        update={
            "ralahami_intro": _without_hotline(plan.ralahami_intro),
            "estimated_cost": _without_hotline(plan.estimated_cost),
            "follow_up_questions": [_without_hotline(item) for item in plan.follow_up_questions],
        }
    )
    contacts = []
    for contact in plan.contacts:
        url = contact.url
        if url and (
            is_document_url(url)
            or any(mark in url for mark in (" ", "]", "(", ")"))
            or not is_official_lookup_url(url)
        ):
            url = None
        contacts.append(
            contact.model_copy(
                update={
                    "url": url,
                    "label": _without_hotline(contact.label),
                    "phone": None if contact.phone and "1919" in contact.phone else contact.phone,
                    "carrier_note": _without_hotline(contact.carrier_note or "") or None,
                }
            )
        )
    steps = []
    for step in plan.steps:
        url = step.appointment_url
        if url and (
            is_document_url(url)
            or any(mark in url for mark in (" ", "]", "(", ")"))
            or not is_official_lookup_url(url)
        ):
            url = None
        steps.append(
            step.model_copy(
                update={
                    "appointment_url": url,
                    "title": _without_hotline(step.title),
                    "department": _without_hotline(step.department),
                    "location": _without_hotline(step.location),
                    "instructions": _without_hotline(step.instructions),
                    "fee_lkr": _without_hotline(step.fee_lkr),
                }
            )
        )
    return plan.model_copy(update={"contacts": contacts, "steps": steps})


def urlparse_host(url: str) -> str:
    from urllib.parse import urlparse

    return urlparse(url).hostname or url


_DISTRICTS = {
    "colombo": "Colombo",
    "gampaha": "Gampaha",
    "kalutara": "Kalutara",
    "kandy": "Kandy",
    "matale": "Matale",
    "nuwara eliya": "Nuwara Eliya",
    "galle": "Galle",
    "matara": "Matara",
    "hambantota": "Hambantota",
    "jaffna": "Jaffna",
    "kilinochchi": "Kilinochchi",
    "mannar": "Mannar",
    "vavuniya": "Vavuniya",
    "mullaitivu": "Mullaitivu",
    "batticaloa": "Batticaloa",
    "ampara": "Ampara",
    "trincomalee": "Trincomalee",
    "kurunegala": "Kurunegala",
    "puttalam": "Puttalam",
    "anuradhapura": "Anuradhapura",
    "polonnaruwa": "Polonnaruwa",
    "badulla": "Badulla",
    "monaragala": "Monaragala",
    "ratnapura": "Ratnapura",
    "kegalle": "Kegalle",
}
_LOCAL_OFFICE = re.compile(
    r"divisional secretariat|grama niladhari|municipal|pradeshiya|urban council",
    re.IGNORECASE,
)


def _host_district(url: str | None) -> str | None:
    host = (urlparse(url or "").hostname or "").lower()
    labels = [part for part in host.split(".") if part and part != "www"]
    if not labels:
        return None
    if labels[0] in _DISTRICTS and any(mark in host for mark in (".ds.gov.lk", ".mc.gov.lk", ".ps.gov.lk")):
        return labels[0]
    return None


def _strip_place(text: str, name: str) -> str:
    cleaned = re.sub(rf"\s*[-–,]\s*{re.escape(name)}\b", "", text or "", flags=re.IGNORECASE)
    cleaned = re.sub(rf"\b{re.escape(name)}\s+", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(rf"\b{re.escape(name)}\b", "", cleaned, flags=re.IGNORECASE)
    return re.sub(r"\s{2,}", " ", cleaned).strip(" -–,")


def _lookup_wording(text: str) -> str:
    return re.sub(r"\bchecked files?\b", "official page", text or "", flags=re.IGNORECASE)


def present_lookup_plan(plan: DynamicCivicPlan, query: str) -> DynamicCivicPlan:
    """A lookup must not call itself a checked file, or send the person to a district they did not name."""
    asked = (query or "").lower()

    def drop_unnamed(text: str, local_only: bool) -> str:
        cleaned = _lookup_wording(text)
        if local_only and not _LOCAL_OFFICE.search(cleaned):
            return cleaned
        for place, name in _DISTRICTS.items():
            if place in asked or name.lower() in asked:
                continue
            if name.lower() in cleaned.lower():
                cleaned = _strip_place(cleaned, name) or "Your local office"
        return cleaned

    steps = []
    for step in plan.steps:
        local = bool(_LOCAL_OFFICE.search(f"{step.department} {step.location}"))
        steps.append(
            step.model_copy(
                update={
                    "title": _lookup_wording(step.title),
                    "department": drop_unnamed(step.department, local_only=True) if local else _lookup_wording(step.department),
                    "location": drop_unnamed(step.location, local_only=True) if local else _lookup_wording(step.location),
                    "instructions": _lookup_wording(step.instructions),
                }
            )
        )
    contacts = []
    for contact in plan.contacts:
        label = _lookup_wording(contact.label)
        district = _host_district(contact.url)
        if district and district not in asked and _DISTRICTS[district].lower() not in asked:
            label = "An official page for this service. Use the office for your own area."
        else:
            label = drop_unnamed(label, local_only=True)
        contacts.append(contact.model_copy(update={"label": label, "carrier_note": _lookup_wording(contact.carrier_note or "") or None}))
    intro = drop_unnamed(plan.ralahami_intro, local_only=True)
    return plan.model_copy(
        update={
            "service_title": _lookup_wording(plan.service_title),
            "ralahami_intro": intro,
            "steps": steps,
            "contacts": contacts,
            "follow_up_questions": [_lookup_wording(item) for item in plan.follow_up_questions],
        }
    )


def _unread_intro(lang: LanguageCode) -> str:
    if lang == LanguageCode.SI:
        return (
            "නිල පිටුව දැන් කියවිය නොහැක. පසුව ඒ පිටුව බලන්න. "
            "ඒ පිටුවේ නැති කාර්යාලයක් මම කියන්නේ නැහැ."
        )
    if lang == LanguageCode.TA:
        return (
            "அதிகாரப்பூர்வ பக்கத்தை இப்போது படிக்க முடியவில்லை. பின்னர் அந்தப் பக்கத்தைப் பாருங்கள். "
            "அந்தப் பக்கத்தில் இல்லாத அலுவலகத்தை நான் சொல்ல மாட்டேன்."
        )
    return (
        "The official page could not be read just now. Try that page later. "
        "I will not name an office that is not on that page."
    )


def plan_when_page_unreadable(citations: list[dict], lang: LanguageCode = LanguageCode.EN) -> DynamicCivicPlan | None:
    if not citations:
        return None
    first = citations[0]
    url = str(first.get("url") or "")
    return DynamicCivicPlan(
        service_slug="official-page",
        service_title="Official page could not be read",
        ralahami_intro=_unread_intro(lang),
        total_estimated_time="See the official page",
        estimated_cost=_VERIFY,
        steps=[
            DynamicStepSchema(
                step_number=1,
                title="Open the official page when it loads",
                department="Official page",
                location=url,
                maps_query="Official government page Sri Lanka",
                estimated_time="See the official page",
                fee_lkr=_VERIFY,
                required_documents=["The documents named on the official page"],
                instructions="The page did not load, so the office and the steps are not confirmed here.",
                appointment_url=url or None,
            )
        ],
        traps=[],
        contacts=[DynamicContactSchema(label=str(first.get("title") or "Official page"), url=url or None)],
        follow_up_questions=[
            "Which government office is this?",
            "Is there an official page for this?",
            "I need this in Sinhala",
        ],
    )


def _page_intro(title: str, lang: LanguageCode) -> str:
    if lang == LanguageCode.SI:
        return (
            f"නිල පිටුවේ {title} නම් කර ඇත. ඒ පිටුව විවෘත කර ගාස්තුව එහි තහවුරු කරන්න. "
            "ඒ පිටුවේ නොමැති ගාස්තුවක් මම එකතු කරන්නේ නැහැ."
        )
    if lang == LanguageCode.TA:
        return (
            f"அதிகாரப்பூர்வ பக்கம் {title} என்று குறிப்பிடுகிறது. அந்தப் பக்கத்தைத் திறந்து கட்டணத்தை அங்கே உறுதிப்படுத்துங்கள். "
            "அந்தப் பக்கத்தில் இல்லாத கட்டணத்தை நான் சேர்க்க மாட்டேன்."
        )
    return (
        f"The official page names {title}. Open that page and confirm the fee there. "
        "I will not add a fee that page does not print."
    )


def plan_from_official_pages(
    query: str,
    research: str,
    citations: list[dict],
    lang: LanguageCode = LanguageCode.EN,
) -> DynamicCivicPlan | None:
    if not citations:
        return None
    first = citations[0]
    title = str(first.get("title") or first.get("url") or "Official page")
    slug = re.sub(r"[^a-z0-9]+", "-", query.lower()).strip("-")[:32] or "official-page"
    return DynamicCivicPlan(
        service_slug=slug,
        service_title=title[:120],
        ralahami_intro=_page_intro(title, lang),
        total_estimated_time="See the official page",
        estimated_cost=_VERIFY,
        steps=[
            DynamicStepSchema(
                step_number=1,
                title="Read the official page",
                department=title[:120],
                location=str(first.get("url") or ""),
                maps_query=title[:80],
                estimated_time="See the official page",
                fee_lkr=_VERIFY,
                required_documents=["The documents named on the official page"],
                instructions="Use the official page for the steps and the documents. Confirm the fee there before you pay.",
                appointment_url=str(first.get("url") or "") or None,
            )
        ],
        traps=[],
        contacts=[
            DynamicContactSchema(label=title[:80], url=str(first.get("url") or "") or None)
        ],
        follow_up_questions=[
            "Which government office is this?",
            "Is there an official page for this?",
            "I need this in Sinhala",
        ],
    )


async def synthesize_open_world_workload(
    query: str,
    lang: LanguageCode,
    adk_note: str | None = None,
) -> tuple[DynamicCivicPlan | None, list[dict], str]:
    """One official search, then one JSON structuring call. No second research pass."""

    def _unpack_cached(value):
        if value is None:
            return None
        if isinstance(value, tuple) and len(value) == 2:
            return value[0], value[1], ""
        return value

    del adk_note
    if not model_orchestrator.is_configured():
        return None, [], ""

    intent = f"lookup-v3:{lang.value}:{normalize_intent(query)}"
    if "REDACTED" in query:
        cached = None
    else:
        cached = _unpack_cached(model_orchestrator.get_cached("open_world_intent", intent))
    if cached is not None:
        return cached

    from google.genai import types

    system_inst = (
        f"{RALAHAMI_BASE_PROMPT}\n{get_language_instruction(lang)}\n"
        "Use official Sri Lankan government pages only. "
        "A fee or a phone number may be stated only when that exact value is on the page."
    )
    research_prompt = (
        f"The person did not name an office. Their question: {query}\n"
        "Search Sri Lankan .gov.lk pages and find which office is responsible. "
        "Name that office in the first sentence, with the official page URL on .gov.lk. "
        "Then the steps and the documents that page actually prints. "
        "Include a fee or a phone number only when that page prints it. "
        "If the page does not print it, say it must be confirmed on the official page. "
        "Do not answer from a list of offices we already stored."
    )
    grounded_text = ""
    citations: list[dict] = []
    try:
        grounded_resp, _ = await model_orchestrator.generate_with_fallback(
            tier=ModelTier.FAST,
            contents=research_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_inst,
                temperature=0,
                max_output_tokens=1024,
                tools=[types.Tool(google_search=types.GoogleSearch())],
            ),
        )
        grounded_text = (grounded_resp.text or "")[:8000]
        citations = official_search_citations(citations_from_grounding(grounded_resp))
        seen_urls = {item["url"] for item in citations}
        for item in gov_urls_named_in_research(grounded_text):
            if item["url"] not in seen_urls:
                citations.append(item)
                seen_urls.add(item["url"])
    except Exception:
        grounded_text = ""
        citations = []
    if not grounded_text or not citations:
        grounded_text, citations = await research_from_official_pages(query)
    if grounded_text == "UNREAD_OFFICIAL_PAGE" and citations:
        plan = plan_when_page_unreadable(citations, lang)
        if plan is None:
            return None, citations, grounded_text
        return _clean_plan_urls(plan), _clean_citations(citations), grounded_text
    if not grounded_text or not citations:
        return None, citations, grounded_text

    researched = _unpack_cached(model_orchestrator.get_cached("open_world_research_v3", grounded_text))
    if researched is not None:
        model_orchestrator.set_cached("open_world_intent", intent, researched)
        return researched

    struct_prompt = (
        f"Citizen query: {query}\n\n"
        f"Official research:\n{grounded_text}\n\n"
        f"Source URLs from the search tool:\n{json.dumps(citations, ensure_ascii=False)}\n\n"
        "Turn this into the journey JSON. "
        "The department and the first sentence of ralahami_intro must be the office named in the research, not a stored file. "
        "If a fee or phone was not in the research, write 'Verify on the official page'. "
        "Do not add a URL that is not in the source list. "
        "ralahami_intro must sound like Ralahami the civic uncle — warm, short, protective — "
        "two or three sentences: the office, the official page, the next step. "
        "No corporate cheer ('Certainly!', 'Great question!'). Prefer 'Sit.', 'Hold the bus.', 'Confirm on the official page.' "
        "Do not list conflicting fee amounts in ralahami_intro; disagreements go in the UI card only."
    )
    try:
        struct_resp, _ = await model_orchestrator.generate_with_fallback(
            tier=ModelTier.LITE,
            contents=struct_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_inst,
                response_mime_type="application/json",
                response_schema=DynamicCivicPlan,
                temperature=0,
                max_output_tokens=2048,
            ),
        )
        plan = scrub_plan(DynamicCivicPlan.model_validate_json(struct_resp.text), grounded_text, citations)
        if grounded_text.startswith("PAGE_READ") and lang != LanguageCode.EN:
            plan = plan.model_copy(update={"ralahami_intro": _page_intro(plan.service_title, lang)})
    except Exception:
        plan = plan_from_official_pages(query, grounded_text, citations, lang)
        if plan is None:
            return None, citations, grounded_text
        plan = scrub_plan(plan, grounded_text, citations)
    plan = _clean_plan_urls(plan)
    citations = _clean_citations(citations)
    result = (plan, citations, grounded_text)
    if "REDACTED" not in query:
        model_orchestrator.set_cached("open_world_research_v3", grounded_text, result)
        model_orchestrator.set_cached("open_world_intent", intent, result)
    return result


def dynamic_plan_to_genui_widgets(
    plan: DynamicCivicPlan,
    evidence: EvidenceLevel = EvidenceLevel.SEARCH_GROUNDED,
    grounded_text: str = "",
    citations: list[dict] | None = None,
) -> list[dict]:
    """Convert a DynamicCivicPlan into validated GenUI widget payloads."""
    widgets: list[dict] = []
    note = _EVIDENCE_NOTES.get(evidence, _EVIDENCE_NOTES[EvidenceLevel.SEARCH_GROUNDED])
    cit_list = citations or []

    search_conflict = detect_search_fee_inconsistency(
        plan.service_slug,
        plan.service_title,
        grounded_text,
        cit_list,
        evidence=evidence,
        evidence_note=note,
    )
    search_conflict_payload = None
    if search_conflict:
        plan = plan.model_copy(update={"estimated_cost": _FEE_CONFLICT_MSG})
        search_conflict_payload = search_conflict.model_dump()

    def _step_fee(fee: str) -> str:
        if search_conflict and re.search(r"\d", fee or ""):
            return _FEE_CONFLICT_MSG
        return fee

    steps = [
        ProcessStep(
            step_number=s.step_number,
            title=s.title,
            department=s.department,
            location=s.location,
            maps_query=s.maps_query,
            estimated_time=s.estimated_time,
            fee_lkr=_step_fee(s.fee_lkr),
            required_documents=s.required_documents,
            instructions=s.instructions,
            appointment_required=s.appointment_required,
            appointment_url=s.appointment_url,
            working_hours=s.working_hours,
        )
        for s in plan.steps
    ]

    widgets.append(
        JourneyPlannerPayload(
            service_id=plan.service_slug,
            service_title=plan.service_title,
            branch_label=f"Live Grounded Workflow · {plan.service_title}",
            total_estimated_time=plan.total_estimated_time,
            estimated_cost=plan.estimated_cost,
            steps=steps,
            last_verified="Live search today" if evidence == EvidenceLevel.SEARCH_GROUNDED else "Not audited",
            evidence=evidence,
            evidence_note=note,
        ).model_dump()
    )

    if search_conflict_payload:
        widgets.append(search_conflict_payload)

    if plan.time_blocks or plan.google_reviews:
        from urllib.parse import quote_plus

        widgets.append(
            TimeAndReviewsPayload(
                service_id=plan.service_slug,
                total_door_to_door=plan.total_estimated_time,
                recommended_arrival=plan.recommended_arrival,
                time_blocks=[
                    TimeBlockItem(
                        phase=tb.phase,
                        duration=tb.duration,
                        percent=tb.percent,
                        tip=tb.tip,
                    )
                    for tb in plan.time_blocks
                ]
                or [
                    TimeBlockItem(
                        phase="Prep & Online Portal Check",
                        duration="15 mins",
                        percent=30,
                        tip="Confirm online rules before traveling",
                    ),
                    TimeBlockItem(
                        phase="On-Site Queue & Counter Processing",
                        duration=plan.total_estimated_time,
                        percent=70,
                        tip=plan.recommended_arrival,
                    ),
                ],
                reviews=[
                    GoogleReviewInsight(
                        place_name=rev.place_name,
                        maps_reviews_url=f"https://www.google.com/maps/search/?api=1&query={quote_plus(rev.place_name + ' Sri Lanka')}",
                        typical_wait=rev.typical_wait,
                        best_time_to_go=rev.best_time_to_go,
                        review_takeaways=rev.review_takeaways,
                    )
                    for rev in plan.google_reviews
                ],
                evidence=evidence,
                evidence_note=note,
            ).model_dump()
        )

    contacts = [
        OfficialContact(
            label=c.label,
            url=c.url,
            phone=c.phone,
            carrier_note=c.carrier_note,
            status=HealthStatus.UNVERIFIED if c.phone else HealthStatus.ONLINE,
        )
        for c in plan.contacts
    ] or [
        OfficialContact(
            label="gov.lk",
            url="https://www.gov.lk/",
            carrier_note="Confirm counter documents on the department’s official page before traveling.",
            status=HealthStatus.ONLINE,
        )
    ]

    widgets.append(
        OfficialLinksPayload(
            service_id=plan.service_slug,
            department=steps[-1].department if steps else plan.service_title,
            contacts=contacts,
            evidence=evidence,
            evidence_note=note,
        ).model_dump()
    )

    all_docs: list[str] = []
    for s in steps:
        for d in s.required_documents:
            if d not in all_docs:
                all_docs.append(d)

    widgets.append(
        ReadinessPassPayload(
            pass_id=f"PASS-{uuid.uuid4().hex[:6].upper()}",
            service_title=plan.service_title,
            office_destination=steps[-1].location if steps else "Confirm office location on portal",
            appointment_needed=any(s.appointment_required for s in steps),
            appointment_portal=next((s.appointment_url for s in steps if s.appointment_required and s.appointment_url), None),
            checklist_items=all_docs or ["The documents named on the official page"],
            emergency_fallback="If any link or phone fails, flag it on Ralahami's Radar and verify via gic.gov.lk.",
            evidence=evidence,
            evidence_note=note,
        ).model_dump()
    )

    widgets.append(
        FollowUpSuggestionsPayload(
            suggestions=plan.follow_up_questions[:4]
            or [
                "Can I do any part of this online?",
                "What documents do I need from my Grama Niladhari?",
                "Translate this checklist to Sinhala / Tamil",
            ]
        ).model_dump()
    )
    return widgets


def build_offline_open_world_scaffold(query: str, lang: LanguageCode) -> tuple[str, list[dict]]:
    """Honest universal civic verification workflow when live Gemini Search is offline."""
    clean_q = query.strip()
    slug = re.sub(r"[^a-z0-9]+", "-", clean_q.lower()).strip("-")[:32] or "custom-gov-service"
    note = _EVIDENCE_NOTES[EvidenceLevel.UNKNOWN]

    widgets = [
        OfficialLinksPayload(
            service_id=slug,
            department="Sri Lanka e-Government Gateway",
            evidence=EvidenceLevel.UNKNOWN,
            evidence_note=_EVIDENCE_NOTES[EvidenceLevel.UNKNOWN],
            contacts=[
                OfficialContact(
                    label="gov.lk",
                    url="https://www.gov.lk/",
                    status=HealthStatus.ONLINE,
                ),
                OfficialContact(
                    label="gov.lk service directory",
                    url="https://www.gov.lk/view_department.php?deptview=1",
                    status=HealthStatus.ONLINE,
                ),
            ],
        ).model_dump(),
        FollowUpSuggestionsPayload(
            suggestions=[
                "Which government office is this?",
                "Is there an official page for this?",
                "I need this in Sinhala",
            ]
        ).model_dump(),
    ]

    if lang == LanguageCode.SI:
        reply = (
            "මේ වැඩේ කවර කාර්යාලයද කියා තවම හමු වී නැහැ. ගාස්තුව නිල පිටුවෙන් බලන්න. "
            "නිල පිටුවේ නැති කාර්යාලයක් මම කියන්නේ නැහැ."
        )
    elif lang == LanguageCode.TA:
        reply = (
            "இந்த வேலை எந்த அலுவலகம் என்று இன்னும் கிடைக்கவில்லை. கட்டணத்தை அதிகாரப்பூர்வ பக்கத்தில் பாருங்கள். "
            "அதிகாரப்பூர்வ பக்கத்தில் இல்லாத அலுவலகத்தை நான் சொல்ல மாட்டேன்."
        )
    else:
        reply = (
            "I have not found which office does this. Confirm the fee on the official page. "
            "I will not name an office that is not on that page."
        )
    return reply, widgets

