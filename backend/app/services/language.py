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
    """Warm, stress-relieving Ralahami intro when Gemini LLM narrative is unavailable."""
    q = query.lower()
    is_frustrated = any(
        w in q
        for w in [
            "waste",
            "wasted",
            "day",
            "1919",
            "broken",
            "not working",
            "mobitel",
            "qr",
            "wall",
            "stuck",
            "confused",
            "lost",
            "aiyo",
            "aiyoo",
            "රස්තියාදු",
            "කලබල",
            "වැඩ නෑ",
            "නොම්බර",
            "බත්තරමුල්ල",
            "අහිමි",
            "வீண்",
            "வேலை செய்யல",
            "எண்",
            "குழப்பம்",
        ]
    )

    if lang == LanguageCode.SI:
        intro = (
            "කලබල වෙන්න එපා පුතා — බත්තරමුල්ලේ රස්තියාදු වෙන්න කලින් මම ඔක්කොම පැහැදිලිව හදලා දුන්නා. "
            if is_frustrated
            else "ආයුබෝවන්! හරි, මේ වැඩේට යන්න ඕනෙ හරිම පාර මම පහතින් පියවරෙන් පියවර සකස් කළා. "
        )
        trap_note = "වැදගත්ම දේ: පහතින් තියෙන අනතුරු ඇඟවීම් (Trap Alerts) අනිවාර්යයෙන් බලන්න." if has_traps else ""
        return f"{intro}**{proc_title}** සඳහා සම්පූර්ණ සැලැස්ම සහ ලේඛන ලැයිස්තුව පහතින් බලන්න. {trap_note}"

    if lang == LanguageCode.TA:
        return (
            f"வணக்கம்! பதட்டப்படாதீங்க — **{proc_title}** சேவைக்கான சரியான வழிமுறைகள், கட்டணங்கள் மற்றும் "
            "கவனிக்க வேண்டிய முக்கிய எச்சரிக்கைகளை கீழே வரிசையாக கொடுத்துள்ளேன்."
        )

    if is_frustrated:
        return (
            f"Take a deep breath — what happened to you shouldn't happen to anyone. Let's make sure you do NOT lose another day. "
            f"I pulled the verified rules and citizen trap alerts for **{proc_title}** below. Check the warning card first, tick off your bag checklist, and use the working appointment link directly."
        )
    return (
        f"Ayubowan! Here is your complete, step-by-step plan for **{proc_title}**. "
        "I've highlighted the hidden traps citizens run into first, followed by your interactive checklist and live-checked `.gov.lk` links."
    )

