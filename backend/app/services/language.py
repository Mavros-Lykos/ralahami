"""Trilingual detection & localized fallback copy for Ralahami."""

import re

from app.schemas.civic import LanguageCode


def detect_language(text: str, requested: LanguageCode) -> LanguageCode:
    """Honor the language the citizen picked in the header for this turn.

    Script detection is only a fallback when the page did not send a language.
    Mid-thread EN/SI/TA switches must change the next answer.
    """
    if requested in (LanguageCode.EN, LanguageCode.SI, LanguageCode.TA):
        return requested
    if re.search(r"[\u0D80-\u0DFF]", text):
        return LanguageCode.SI
    if re.search(r"[\u0B80-\u0BFF]", text):
        return LanguageCode.TA
    return requested


def build_triage_intro(lang: LanguageCode, proc_title: str) -> str:
    """Intro when the checked file has more than one route and the person still has to choose."""
    if lang == LanguageCode.SI:
        return (
            f"මේක පරීක්ෂා කළ ගොනුව — {proc_title}. "
            "මාර්ග එකකට වඩා තියෙනවා. ඔබේ ලියකියවිලි වලට ගැලපෙන එක තෝරන්න."
        )
    if lang == LanguageCode.TA:
        return (
            f"இது சரிபார்த்த கோப்பு — {proc_title}. "
            "ஒன்றுக்கு மேற்பட்ட வழிகள் உள்ளன. உங்கள் ஆவணங்களுக்குப் பொருந்தும் வழியைத் தேர்ந்தெடுங்கள்."
        )
    return (
        f"This is the checked file for {proc_title}. "
        "It has more than one route. Choose the one that matches your papers."
    )


def build_catalog_fallback_intro(
    query: str,
    lang: LanguageCode,
    proc_title: str,
    has_traps: bool,
) -> str:
    """Intro when Gemini is unavailable. Does not assume a particular office problem."""
    del query
    if lang == LanguageCode.SI:
        if has_traps:
            return (
                f"ආයුබෝවන් පුතා. මේක පරීක්ෂා කළ ගොනුව — {proc_title}. "
                "පළමුව අනතුරු ඇඟවීම කියවන්න. ඊළඟට පියවර. බස් එකට නගින්න එපා."
            )
        return (
            f"ආයුබෝවන්. මේක පරීක්ෂා කළ ගොනුව — {proc_title}. "
            "පියවර පහතින්. කවුන්ටරයේ කාඩ් එක පෙන්වන්න."
        )
    if lang == LanguageCode.TA:
        if has_traps:
            return (
                f"வணக்கம். இது சரிபார்த்த கோப்பு — {proc_title}. "
                "முதலில் எச்சரிக்கையைப் படியுங்கள். பிறகு படிகள். பேருந்தில் ஏறாதீர்கள்."
            )
        return (
            f"வணக்கம். இது சரிபார்த்த கோப்பு — {proc_title}. "
            "படிகள் கீழே. கவுண்டரில் அட்டையைக் காட்டுங்கள்."
        )
    if has_traps:
        return (
            f"Sit. This is the checked file for {proc_title}. "
            "The warning is first. The steps are under it. Do not catch the bus yet."
        )
    return (
        f"This is the checked file for {proc_title}. "
        "The steps are below. Show the card at the counter — do not trust only the spoken voice."
    )
