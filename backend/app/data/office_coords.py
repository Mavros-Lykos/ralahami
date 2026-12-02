"""Public government building coordinates & verified counter phrases (zero user PII)."""

from app.schemas.genui import CounterPhraseItem, OfficeStopCoord

PUBLIC_OFFICE_COORDS: dict[str, tuple[float, float]] = {
    "pelawatta": (6.8906, 79.9327),
    "suhurupaya": (6.9016, 79.9182),
    "ntmi": (6.8729, 79.8897),
    "werahera": (6.8350, 79.9036),
    "police headquarters": (6.9331, 79.8442),
    "registrar general": (6.9009, 79.9195),
}

COUNTER_PHRASES_BY_SERVICE: dict[str, tuple[str, str, list[CounterPhraseItem]]] = {
    "al-certificate-attestation": (
        "Dept. of Examinations & MFA Consular Counter",
        "Show or read these exact phrases at the counter so there is zero misunderstanding:",
        [
            CounterPhraseItem(
                purpose="At Exam Dept (Pelawatta) — request the right attestation-ready certificate",
                english="I need a certified A/L result sheet specifically for Foreign Ministry Consular attestation.",
                sinhala="මට විදේශ කටයුතු අමාත්‍යාංශයේ (Foreign Ministry) සහතික කිරීම සඳහා උසස් පෙළ ප්‍රතිඵල සහතිකයක් අවශ්‍යයි.",
                tamil="வெளிவிவகார அமைச்சின் அத்தாட்சிப்படுத்தலுக்காக எனது உயர்தரப் பரீட்சைச் சான்றிதழ் தேவை.",
            ),
            CounterPhraseItem(
                purpose="At Foreign Ministry (Suhurupaya 16th Floor) — confirming eChannelling booking",
                english="I have already booked my Document Attestation appointment via eChannelling / MFA portal.",
                sinhala="මම eChannelling හරහා Foreign Ministry Document Attestation appointment එකක් වෙන්කරගෙන ආවේ.",
                tamil="நான் eChannelling மூலம் வெளிவிவகார அமைச்சின் ஆவண அத்தாட்சிப்படுத்தல் முன்பதிவைச் செய்துள்ளேன்.",
            ),
        ],
    ),
    "passport-application": (
        "Immigration & Emigration Counter",
        "Use these exact phrases when talking to the photo studio or Immigration counter:",
        [
            CounterPhraseItem(
                purpose="At the photo studio BEFORE paying",
                english="Are you registered with the Immigration e-photo system? I need the printed digital upload receipt.",
                sinhala="ඔයාලා Immigration e-photo system එකේ ලියාපදිංචිද? මට photo upload receipt එක අවශ්‍යයි.",
                tamil="நீங்கள் குடிவரவு e-photo முறையில் பதிவு செய்யப்பட்ட ஸ்டுடியோவா? எனக்கு டிஜிட்டல் ரசீது தேவை.",
            )
        ],
    ),
    "nic-application": (
        "Grama Niladhari & Divisional Secretariat",
        "Use this phrase to make sure your One-Day NIC form isn't rejected at Battaramulla:",
        [
            CounterPhraseItem(
                purpose="At Divisional Secretariat for One-Day DRP Battaramulla submission",
                english="I am applying for One-Day NIC service at DRP Battaramulla — please seal and endorse my application.",
                sinhala="මම බත්තරමුල්ල DRP එක්දින සේවාවට යන්නේ — කරුණාකර මගේ අයදුම්පත මුද්‍රා තබා සහතික කරන්න.",
                tamil="நான் பத்தரமுல்லை DRP ஒரு நாள் சேவைக்கு விண்ணப்பிக்கிறேன் — தயவுசெய்து விண்ணப்பத்தை முத்திரையிட்டு சான்றளிக்கவும்.",
            )
        ],
    ),
    "driving-license": (
        "NTMI & DMT Werahera Counter",
        "Confirm you're getting the NTMI-approved medical before queuing at DMT:",
        [
            CounterPhraseItem(
                purpose="Checking medical validity at counter",
                english="I have my booked NTMI medical certificate and NIC for driving license renewal.",
                sinhala="මගේ රියදුරු බලපත්‍ර අලුත් කිරීම සඳහා NTMI වෛද්‍ය සහතිකය සහ හැඳුනුම්පත තියෙනවා.",
                tamil="சாரதி அனுமதிப்பத்திரத்தை புதுப்பிக்க எனது NTMI மருத்துவ சான்றிதழ் மற்றும் NIC உள்ளது.",
            )
        ],
    ),
}


def extract_office_stops(steps) -> list[OfficeStopCoord]:
    """Match process steps to public building coordinates for OpenStreetMap rendering."""
    stops: list[OfficeStopCoord] = []
    seen: set[tuple[float, float]] = set()
    for step in steps:
        loc_lower = f"{step.location} {step.maps_query}".lower()
        for key, (lat, lng) in PUBLIC_OFFICE_COORDS.items():
            if key in loc_lower and (lat, lng) not in seen:
                seen.add((lat, lng))
                stops.append(
                    OfficeStopCoord(
                        step_number=step.step_number,
                        name=step.department,
                        lat=lat,
                        lng=lng,
                        note=step.location,
                    )
                )
                break
    return stops

