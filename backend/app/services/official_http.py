"""Fetch official pages with TLS on, and stop when a redirect leaves the allowed hosts."""

from urllib.parse import urljoin, urlparse

import httpx

from app.data.processes import PROCESS_CATALOG


def official_hosts() -> set[str]:
    hosts = {"gov.lk"}
    urls: list[str] = []
    for proc in PROCESS_CATALOG.values():
        urls.extend(proc.source_urls)
        for branch in proc.branches:
            for contact in branch.contacts:
                if contact.url:
                    urls.append(contact.url)
    for url in urls:
        host = (urlparse(url).hostname or "").lower()
        if host:
            hosts.add(host)
    return hosts


def _bare_host(host: str) -> str:
    return host[4:] if host.startswith("www.") else host


def host_is_allowed(url: str) -> bool:
    host = (urlparse(url).hostname or "").lower()
    if not host:
        return False
    if host == "gov.lk" or host.endswith(".gov.lk"):
        return True
    bare = _bare_host(host)
    return any(_bare_host(item) == bare for item in official_hosts())


async def fetch_official(url: str, timeout: float = 10.0) -> dict:
    """GET one official URL. A redirect onto a host outside the allow-list is rejected."""
    if not host_is_allowed(url):
        return {"status": "rejected", "final_url": url, "http_code": None, "text": "", "title": ""}

    current = url
    async with httpx.AsyncClient(timeout=timeout, verify=True, follow_redirects=False) as client:
        for _ in range(5):
            try:
                response = await client.get(current)
            except Exception as exc:
                return {
                    "status": "unreachable",
                    "final_url": current,
                    "http_code": None,
                    "text": "",
                    "title": "",
                    "error": type(exc).__name__,
                }
            if response.status_code in {301, 302, 303, 307, 308}:
                location = response.headers.get("location") or ""
                nxt = urljoin(current, location)
                if not host_is_allowed(nxt):
                    return {
                        "status": "rejected",
                        "final_url": nxt,
                        "http_code": response.status_code,
                        "text": "",
                        "title": "",
                    }
                current = nxt
                continue
            title = ""
            text = ""
            links: list[dict] = []
            if "html" in response.headers.get("content-type", "") or response.text:
                from bs4 import BeautifulSoup

                soup = BeautifulSoup(response.text, "html.parser")
                for tag in soup(["script", "style", "noscript"]):
                    tag.decompose()
                title = soup.title.string.strip() if soup.title and soup.title.string else current
                text = " ".join(soup.get_text(separator=" ").split())[:6000]
                for anchor in soup.find_all("a", href=True):
                    href = urljoin(str(response.url) or current, anchor["href"])
                    if host_is_allowed(href):
                        links.append(
                            {
                                "label": " ".join(anchor.get_text(" ", strip=True).split())[:120],
                                "url": href,
                            }
                        )
            status = "ok" if response.status_code < 400 else "degraded"
            return {
                "status": status,
                "final_url": str(response.url),
                "http_code": response.status_code,
                "text": text,
                "title": title,
                "links": links,
                "content_type": response.headers.get("content-type", ""),
            }
    return {"status": "rejected", "final_url": current, "http_code": None, "text": "", "title": ""}
