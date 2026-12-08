"""Trilingual detection & localized fallback copy for Ralahami."""

import re

from app.schemas.civic import LanguageCode


def detect_language(text: str, requested: LanguageCode) -> LanguageCode:
    """Detect Sinhala or Tamil Unicode scripts automatically, otherwise keep requested language."""
    if re.search(r"[\u0D80-\u0DFF]", text):
        return LanguageCode.SI
    if re.search(r"[\u0B80-\u0BFF]", text):
        return LanguageCode.TA
    return requested


def build_catalog_fallback_intro(
    query: str,
    lang: LanguageCode,
    proc_title: str,
    has_traps: bool,
) -> str:
    """Intro when Gemini is unavailable. Does not assume a particular office problem."""
    del query
    if lang == LanguageCode.SI:
        trap_note = "පළමුව අනතුරු ඇඟවීම කියවන්න. ඊළඟට පියවර." if has_traps else "පියවර පහතින්."
        return f"ආයුබෝවන්. මේක පරීක්ෂා කළ ගොනුව. {proc_title}. {trap_note}"
    if lang == LanguageCode.TA:
        trap_note = "முதலில் எச்சரிக்கையைப் படியுங்கள். பிறகு படிகள்." if has_traps else "படிகள் கீழே."
        return f"வணக்கம். இது சரிபார்த்த கோப்பு. {proc_title}. {trap_note}"
    warning = "The warning is first. The steps are under it." if has_traps else "The steps are below."
    return f"This is the checked file for {proc_title}. {warning}"
