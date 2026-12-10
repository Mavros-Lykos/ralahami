"""Replace checked English process text with Sinhala or Tamil. Unknown strings stay English."""

from app.schemas.civic import LanguageCode

# English source -> (Sinhala, Tamil). Proper names stay in Latin.
PHRASES: dict[str, tuple[str, str]] = {
    "Is this your first Sri Lankan passport, or have you held one before?": (
        "මේ ඔබේ පළමු ශ්‍රී ලංකා ගමන් බලපත්‍රයද, නැත්නම් කලින් එකක් තිබුණාද?",
        "இது உங்கள் முதல் இலங்கை கடவுச்சீட்டா, அல்லது முன்பு ஒன்று இருந்ததா?",
    ),
    "Pick the route that matches your papers. The file has more than one.": (
        "ඔබේ ලියකියවිලි වලට ගැලපෙන මාර්ගය තෝරන්න. මේ ගොනුවේ මාර්ග එකකට වඩා තියෙනවා.",
        "உங்கள் ஆவணங்களுக்குப் பொருந்தும் வழியைத் தேர்ந்தெடுங்கள். இந்தக் கோப்பில் ஒன்றுக்கு மேற்பட்ட வழிகள் உள்ளன.",
    ),
    "Renewal — you already held a Sri Lankan passport": (
        "අලුත් කිරීම — ඔබට කලින් ශ්‍රී ලංකා ගමන් බලපත්‍රයක් තිබුණා",
        "புதுப்பித்தல் — உங்களிடம் முன்பு இலங்கை கடவுச்சீட்டு இருந்தது",
    ),
    "From 29 October 2026 the department said the online system is only for someone who previously held a passport. The fee is not in this file.": (
        "2026 ඔක්තෝබර් 29 සිට මාර්ගගත ක්‍රමය කලින් ගමන් බලපත්‍රයක් තිබූ අයට පමණි. ගාස්තුව මේ ගොනුවේ නැහැ.",
        "2026 அக்டோபர் 29 முதல் இணைய முறை முன்பு கடவுச்சீட்டு வைத்திருந்தவர்களுக்கு மட்டும். கட்டணம் இந்தக் கோப்பில் இல்லை.",
    ),
    "First passport — you have never held a Sri Lankan passport": (
        "පළමු ගමන් බලපත්‍රය — ඔබ කවදාවත් ශ්‍රී ලංකා ගමන් බලපත්‍රයක් තබා නැහැ",
        "முதல் கடவுச்சீட்டு — நீங்கள் இதற்கு முன் இலங்கை கடவுச்சீட்டு வைத்திருக்கவில்லை",
    ),
    "A first passport is accepted in person. Do not use the online renewal form. The fee is not in this file.": (
        "පළමු ගමන් බලපත්‍රය පුද්ගලිකව භාර දෙන්න. මාර්ගගත අලුත් කිරීමේ පෝරමය පාවිච්චි කරන්න එපා. ගාස්තුව මේ ගොනුවේ නැහැ.",
        "முதல் கடவுச்சீட்டு நேரில் ஏற்கப்படும். இணையப் புதுப்பித்தல் படிவத்தைப் பயன்படுத்த வேண்டாம். கட்டணம் இந்தக் கோப்பில் இல்லை.",
    ),
    "Is this a sole-trader business name (Divisional Secretariat), or a company (Registrar of Companies)?": (
        "මේ තනි පුද්ගල ව්‍යාපාර නාමයක්ද (ප්‍රාදේශීය ලේකම්), නැත්නම් සමාගමක්ද (සමාගම් රෙජිස්ට්‍රාර්)?",
        "இது தனிநபர் வணிகப் பெயரா (பிரதேச செயலகம்), அல்லது நிறுவனமா (நிறுவனப் பதிவாளர்)?",
    ),
    "Sole-trader business name — Divisional Secretariat": (
        "තනි පුද්ගල ව්‍යාපාර නාමය — ප්‍රාදේශීය ලේකම් කාර්යාලය",
        "தனிநபர் வணிகப் பெயர் — பிரதேச செயலகம்",
    ),
    "Not a company. Not a municipal trade licence. Register the trading name at the DS for that area.": (
        "සමාගමක් නොවේ. නාගරික වෙළඳ බලපත්‍රයක් නොවේ. ඒ ප්‍රදේශයේ ප්‍රාදේශීය ලේකම් කාර්යාලයේ ව්‍යාපාර නාමය ලියාපදිංචි කරන්න.",
        "நிறுவனம் அல்ல. நகராட்சி வணிக உரிமம் அல்ல. அந்தப் பகுதிக்கான பிரதேச செயலகத்தில் வணிகப் பெயரைப் பதிவு செய்யுங்கள்.",
    ),
    "Company — Registrar of Companies": (
        "සමාගම — සමාගම් රෙජිස්ට්‍රාර්",
        "நிறுவனம் — நிறுவனப் பதிவாளர்",
    ),
    "Private limited or other company types. Not a sole-trader business name at the DS.": (
        "පුද්ගලික සමාගමක් හෝ වෙනත් සමාගම් වර්ග. ප්‍රාදේශීය ලේකම් කාර්යාලයේ තනි පුද්ගල ව්‍යාපාර නාමය නොවේ.",
        "தனியார் நிறுவனம் அல்லது பிற நிறுவன வகைகள். பிரதேச செயலகத்தில் பதிவு செய்யும் தனிநபர் வணிகப் பெயர் அல்ல.",
    ),
    "Was your A/L or O/L exam held in 2001 or later, and do you need a digital or physical attested certificate?": (
        "ඔබේ උසස් පෙළ හෝ සාමාන්‍ය පෙළ විභාගය 2001 දී හෝ ඊට පසුවද, සහ ඔබට ඩිජිටල් හෝ කඩදාසි සහතිකයක් අවශ්‍යද?",
        "உங்கள் உயர்தர அல்லது சாதாரண தரத் தேர்வு 2001 இல் அல்லது அதற்குப் பிறகா, மேலும் உங்களுக்கு இலக்க அல்லது காகிதச் சான்றிதழ் தேவையா?",
    ),
    "For exams held in 2001 or later, you do NOT need to visit the Department of Examinations or stand in queues at Suhurupaya if your university/recipient accepts MFA digital attestation.": (
        "2001 දී හෝ ඊට පසු විභාග සඳහා, ලබන්නා ඩිජිටල් සහතිකය පිළිගන්නේ නම් විභාග දෙපාර්තමේන්තුවට හෝ සුහුරුපායට යන්න ඕනෑ නැහැ.",
        "2001 இல் அல்லது அதற்குப் பிறகு நடந்த தேர்வுகளுக்கு, பெறுநர் இலக்கச் சான்றிதழை ஏற்றால் தேர்வுத் திணைக்களத்துக்கோ சுஹுருபாயவுக்கோ செல்ல வேண்டியதில்லை.",
    ),
    "Required when you need physical stamps on paper, sat exams before 2001, or already paid at the Department of Examinations and hold a receipt.": (
        "කඩදාසියේ මුද්‍රාවක් අවශ්‍ය නම්, 2001 ට පෙර විභාගය නම්, හෝ විභාග දෙපාර්තමේන්තුවේ ගෙවා රිසිට්පතක් තිබේ නම් මේ මාර්ගය.",
        "காகிதத்தில் முத்திரை தேவைப்பட்டால், 2001 க்கு முன் தேர்வு எழுதியிருந்தால், அல்லது தேர்வுத் திணைக்களத்தில் செலுத்தி ரசீது இருந்தால் இந்த வழி.",
    ),
    "Which route in this file fits?": (
        "මේ ගොනුවේ කුමන මාර්ගය ගැලපේද?",
        "இந்தக் கோப்பில் எந்த வழி பொருந்தும்?",
    ),
    "A/L & O/L Certificate Attestation (Exam Dept + Foreign Ministry)": (
        "උසස් පෙළ / සාමාන්‍ය පෙළ සහතිකය විදේශ අමාත්‍යාංශයෙන් සහතික කිරීම",
        "உயர்தர / சாதாரண தர சான்றிதழ் வெளிவிவகார அமைச்சு அத்தாட்சி",
    ),
    "Exam 2001 or Later — Direct-to-MFA Online Flow (No Battaramulla Visit!)": (
        "2001 හෝ ඊට පසු විභාගය — මාර්ගගතව, බත්තරමුල්ලට යන්න එපා",
        "2001 அல்லது அதற்குப் பின் — இணையத்தில், பத்தரமுல்லைக்குச் செல்ல வேண்டாம்",
    ),
    "Request 'Direct to Foreign Ministry' Certificate Online": (
        "විදේශ අමාත්‍යාංශ සහතිකය මාර්ගගතව ඉල්ලන්න",
        "வெளிவிவகார அமைச்சுச் சான்றிதழை இணையத்தில் கோருங்கள்",
    ),
    "Department of Examinations (Online Portal)": (
        "විභාග දෙපාර්තමේන්තුව (මාර්ගගත)",
        "பரீட்சைத் திணைக்களம் (இணையம்)",
    ),
    "Online — certificate.doenets.lk (No physical visit required)": (
        "මාර්ගගත — certificate.doenets.lk (යන්න ඕන නැහැ)",
        "இணையம் — certificate.doenets.lk (நேரில் செல்ல வேண்டாம்)",
    ),
    "Receive SMS Reference (CM-XXXX) & Complete MFA Authentication": (
        "SMS යොමුව (CM-XXXX) ලබා MFA තහවුරු කරන්න",
        "SMS குறிப்பை (CM-XXXX) பெற்று MFA சரிபார்ப்பை முடிக்கவும்",
    ),
    "Physical Stamp / Pre-2001 / Already Have Exam Dept Receipt — Battaramulla In-Person Flow": (
        "මුද්‍රාව / 2001ට පෙර / විභාග රිසිට් තියෙනවා — බත්තරමුල්ලට යන්න",
        "முத்திரை / 2001க்கு முன் / பரீட்சை ரசீது உள்ளது — பத்தரமுல்லை",
    ),
    "Obtain Physical Certified Certificate from Department of Examinations": (
        "විභාග දෙපාර්තමේන්තුවෙන් සහතික කළ පිටපත ගන්න",
        "பரீட்சைத் திணைக்களத்திலிருந்து சான்றளித்த நகலைப் பெறுங்கள்",
    ),
    "Department of Examinations (Certificates Branch)": (
        "විභාග දෙපාර්තමේන්තුව (සහතික අංශය)",
        "பரீட்சைத் திணைக்களம் (சான்றிதழ் பிரிவு)",
    ),
    "Pelawatta, Battaramulla (Certificates Counter)": (
        "පැලවත්ත, බත්තරමුල්ල (සහතික කවුන්ටරය)",
        "பெலவத்தை, பத்தரமுல்லை (சான்றிதழ் கவுண்டர்)",
    ),
    "Book MANDATORY Foreign Ministry Appointment BEFORE Traveling!": (
        "යන්න කලින් විදේශ අමාත්‍යාංශ වෙන්කිරීම අනිවාර්යයි",
        "செல்வதற்கு முன் வெளிவிவகார அமைச்சு முன்பதிவு கட்டாயம்",
    ),
    "Visit Foreign Ministry Consular Affairs Division (Suhurupaya 16th Floor)": (
        "විදේශ අමාත්‍යාංශ කොන්සියුලර් අංශය (සුහුරුපාය 16 වන මහල)",
        "வெளிவிவகார அமைச்சு தூதரகப் பிரிவு (சுஹுருபாய 16ஆம் மாடி)",
    ),
    "16th Floor, 'Suhurupaya', Sri Subhuthipura Road, Battaramulla": (
        "16 වන මහල, සුහුරුපාය, ශ්‍රී සුභූතිපුර පාර, බත්තරමුල්ල",
        "16ஆம் மாடி, சுஹுருபாய, ஸ்ரீ சுபூதிபுர வீதி, பத்தரமுல்லை",
    ),
    "Receipt Back-Page Phone Numbers Carrier-Locked / Unreachable": (
        "රිසිට් පිටුපස අංක එක් ජාලයකට පමණයි / නාද නොවේ",
        "ரசீதின் பின்பக்க எண்கள் ஒரு வலையமைப்புக்கு மட்டும் / அடிக்காது",
    ),
    "NO Walk-In Attestation at Foreign Ministry (Appointment Mandatory)": (
        "විදේශ අමාත්‍යාංශයට වෙන්කිරීමක් නැතිව යන්න බැහැ",
        "வெளிவிவகார அமைச்சுக்கு முன்பதிவு இல்லாமல் செல்ல முடியாது",
    ),
    "Hidden Wall-Only QR Code & Two Separate Battaramulla Buildings": (
        "QR කේතය බිත්තියේ පමණයි. ගොඩනැගිලි දෙකක් වෙනස්",
        "QR சுவரில் மட்டும். இரண்டு கட்டிடங்கள் தனித்தனி",
    ),
    "Sri Lankan Passport (New / Renewal)": (
        "ශ්‍රී ලංකා ගමන් බලපත්‍රය (නව / අලුත් කිරීම)",
        "இலங்கை கடவுச்சீட்டு (புதியது / புதுப்பித்தல்)",
    ),
    "Passport Application (Online Appointment + Biometric Photo Studio)": (
        "පාස්පෝට් අයදුම (මාර්ගගත වෙන්කිරීම + ඡායාරූප ස්ටුඩියෝ)",
        "கடவுச்சீட்டு விண்ணப்பம் (இணைய முன்பதிவு + புகைப்பட ஸ்டுடியோ)",
    ),
    "Get Authorized Studio Biometric Photo Slip": (
        "අනුමත ස්ටුඩියෝ ඡායාරූප රිසිට්පත ගන්න",
        "அங்கீகரிக்கப்பட்ட ஸ்டுடியோ புகைப்பட ரசீதைப் பெறுங்கள்",
    ),
    "Book Mandatory Online Appointment": (
        "අනිවාර්ය මාර්ගගත වෙන්කිරීම කරන්න",
        "கட்டாய இணைய முன்பதிவைச் செய்யுங்கள்",
    ),
    "Submit Documents & Biometrics at Immigration Office": (
        "ආගමන කාර්යාලයේ ලියකියවිලි සහ ජෛවමිතික භාර දෙන්න",
        "குடியேற்ற அலுவலகத்தில் ஆவணங்களையும் உயிரியளவையும் ஒப்படைக்கவும்",
    ),
    "Ordinary Passport Photos Are Rejected": (
        "සාමාන්‍ය පාස්පෝට් ඡායාරූප ප්‍රතික්ෂේප වේ",
        "சாதாரண கடவுச்சீட்டுப் புகைப்படங்கள் நிராகரிக்கப்படும்",
    ),
    "Regional Office Walk-Ins Turned Away": (
        "ප්‍රාදේශීය කාර්යාලවලට වෙන්කිරීමක් නැතිව යන්න බැහැ",
        "மண்டல அலுவலகங்களுக்கு முன்பதிவு இல்லாமல் செல்ல முடியாது",
    ),
    "National Identity Card (NIC) — New / Replacement / Update": (
        "ජාතික හැඳුනුම්පත (නව / නැතිවූ / සංශෝධන)",
        "தேசிய அடையாள அட்டை (புதியது / தொலைந்தது / திருத்தம்)",
    ),
    "Standard / One-Day NIC Flow": (
        "සාමාන්‍ය / එක් දින හැඳුනුම්පත් මාර්ගය",
        "சாதாரண / ஒரு நாள் அடையாள அட்டை வழி",
    ),
    "Get Form DRP/1/7/8 Certified by Grama Niladhari (GN)": (
        "ග්‍රාම නිලධාරීගෙන් DRP/1/7/8 පෝරමය සහතික කරගන්න",
        "கிராம அலுவலரிடம் DRP/1/7/8 படிவத்தைச் சான்றாக்குங்கள்",
    ),
    "Divisional Secretariat Certification (or DRP Battaramulla One-Day)": (
        "ප්‍රාදේශීය ලේකම් සහතිකය (හෝ DRP බත්තරමුල්ල එක් දින)",
        "பிரதேச செயலகச் சான்று (அல்லது DRP பத்தரமுல்லை ஒரு நாள்)",
    ),
    "Cannot Skip Grama Niladhari & Divisional Secretariat for One-Day NIC": (
        "එක් දින හැඳුනුම්පතට ග්‍රාම නිලධාරී සහ ප්‍රාදේශීය ලේකම් මඟ හැරිය නොහැක",
        "ஒரு நாள் அட்டைக்கு கிராம அலுவலரையும் பிரதேச செயலகத்தையும் தவிர்க்க முடியாது",
    ),
    "Driving License (New / Renewal) + NTMI Medical": (
        "රියදුරු බලපත්‍රය (නව / අලුත්) සහ NTMI වෛද්‍ය",
        "சாரதி அனுமதிப்பத்திரம் (புதியது / புதுப்பித்தல்) மற்றும் NTMI மருத்துவம்",
    ),
    "NTMI Medical + DMT License Flow": (
        "NTMI වෛද්‍ය පරීක්ෂණය සහ DMT බලපත්‍ර මාර්ගය",
        "NTMI மருத்துவம் மற்றும் DMT உரிம வழி",
    ),
    "Book NTMI Medical Examination Appointment": (
        "NTMI වෛද්‍ය පරීක්ෂණ වෙන්කිරීම කරන්න",
        "NTMI மருத்துவப் பரிசோதனை முன்பதிவு செய்யுங்கள்",
    ),
    "Submit Application at DMT (Werahera / District Office)": (
        "DMT (වේරහැර / දිස්ත්‍රික් කාර්යාලය) අයදුම භාර දෙන්න",
        "DMT (வேரஹர / மாவட்ட அலுவலகம்) விண்ணப்பத்தை ஒப்படைக்கவும்",
    ),
    "Do Not Visit DMT Without a Valid NTMI Medical Certificate": (
        "වලංගු NTMI වෛද්‍ය සහතිකයක් නැතිව DMT යන්න එපා",
        "செல்லுபடியாகும் NTMI மருத்துவச் சான்றிதழ் இல்லாமல் DMT செல்லாதீர்கள்",
    ),
    "Police Clearance Certificate": (
        "පොලිස් නිෂ්කාශන වාර්තාව",
        "பொலிஸ் நற்சான்றிதழ்",
    ),
    "Online Police Clearance Portal": (
        "මාර්ගගත පොලිස් නිෂ්කාශන ද්වාරය",
        "இணைய பொலிஸ் நற்சான்றிதழ் தளம்",
    ),
    "Submit Online Clearance Request": (
        "මාර්ගගත නිෂ්කාශන ඉල්ලීම යවන්න",
        "இணைய நற்சான்றிதழ் கோரிக்கையை அனுப்புங்கள்",
    ),
    "Local Police Station OIC Delay": (
        "ප්‍රාදේශීය පොලිස් ස්ථානයේ ප්‍රමාදය",
        "உள்ளூர் பொலிஸ் நிலைய தாமதம்",
    ),
    "Birth / Marriage / Death Certificate Certified Copy (eBMD)": (
        "උප්පැන්න / විවාහ / මරණ සහතික පිටපත (eBMD)",
        "பிறப்பு / திருமண / இறப்பு சான்றிதழ் நகல் (eBMD)",
    ),
    "Online eBMD Portal": (
        "මාර්ගගත eBMD ද්වාරය",
        "இணைய eBMD தளம்",
    ),
    "Apply on eBMD Portal": (
        "eBMD ද්වාරයෙන් අයදුම් කරන්න",
        "eBMD தளத்தில் விண்ணப்பிக்கவும்",
    ),
    "Wrong Divisional Secretariat Selection Causes Silent Delays": (
        "වැරදි ප්‍රාදේශීය ලේකම් කාර්යාලය නිසා ප්‍රමාදය",
        "தவறான பிரதேச செயலகம் அமைதியான தாமதத்தை உண்டாக்கும்",
    ),
    "Receipt phone numbers may not work": (
        "රිසිට්පතේ අංක වැඩ නොකළ හැකියි",
        "ரசீது எண்கள் வேலை செய்யாமல் போகலாம்",
    ),
}


PHRASES.update({
    "Open certificate.doenets.lk → Click 'Request Certificates' → Select 'Foreign Ministry Certificate (Direct to Foreign Ministry)'. Verify your index number and mobile number carefully before paying.": (
        "certificate.doenets.lk අරින්න → Request Certificates → Foreign Ministry Certificate (Direct to Foreign Ministry) තෝරන්න. ගෙවන්න කලින් index අංකය සහ ජංගම අංකය හොඳින් බලන්න.",
        "certificate.doenets.lk திறந்து Request Certificates → Foreign Ministry Certificate (Direct to Foreign Ministry) தேர்வு செய்யுங்கள். பணம் செலுத்தும் முன் index எண்ணையும் கைபேசி எண்ணையும் சரிபாருங்கள்.",
    ),
    "Apply at the Certificates Branch, Pelawatta. Explicitly tell the counter officer the certificate is for Foreign Ministry Attestation. Keep the payment receipt safe.": (
        "පැලවත්ත සහතික අංශයෙන් අයදුම් කරන්න. මෙය විදේශ අමාත්‍යාංශ සහතිකය සඳහා බව කවුන්ටරයේ කියන්න. ගෙවීම් රිසිට්පත තබා ගන්න.",
        "பெலவத்தை சான்றிதழ் பிரிவில் விண்ணப்பிக்கவும். இது வெளிவிவகார அமைச்சு அத்தாட்சிக்கு என்று கவுண்டரில் சொல்லுங்கள். கட்டண ரசீதை வைத்திருங்கள்.",
    ),
    "Book online via eChannelling (search 'FOREIGN MINISTRY, DOCUMENT ATTESTATION') or mfa.gov.lk → Online Consular Services → Get an appointment for attestation. Only arrive on the confirmed slot.": (
        "eChannelling හි FOREIGN MINISTRY, DOCUMENT ATTESTATION සොයන්න, නැතහොත් mfa.gov.lk. තහවුරු වූ වේලාවට පමණක් යන්න.",
        "eChannelling இல் FOREIGN MINISTRY, DOCUMENT ATTESTATION தேடுங்கள், அல்லது mfa.gov.lk. உறுதி செய்த நேரத்தில் மட்டும் செல்லுங்கள்.",
    ),
    "Arrive 20 mins before your appointment slot at Suhurupaya, Battaramulla (note: this is a DIFFERENT building from the Exam Dept in Pelawatta!). Take the lift to the 16th Floor, present your appointment SMS, pay at the counter, and wait for the attested stamp.": (
        "සුහුරුපායට වෙන්කිරීමට මිනිත්තු 20කට කලින් එන්න. මෙය පැලවත්ත විභාග දෙපාර්තමේන්තුව නොවේ. 16 වන මහලට යන්න. SMS එක පෙන්වන්න.",
        "சுஹுருபாய முன்பதிவுக்கு 20 நிமிடம் முன் வாருங்கள். இது பெலவத்தை பரீட்சைத் திணைக்களம் அல்ல. 16ஆம் மாடிக்குச் செல்லுங்கள். SMS காட்டுங்கள்.",
    ),
    "Phone numbers printed on some receipts go unanswered. They are not a substitute for the official booking page.": (
        "සමහර රිසිට්පත්වල අංකවලට උත්තරයක් නැහැ. ඒවා නිල වෙන්කිරීමේ පිටුවට ආදේශකයක් නොවේ.",
        "சில ரசீது எண்களுக்கு பதில் இல்லை. அவை அதிகாரப்பூர்வ முன்பதிவுப் பக்கத்துக்கு மாற்றாகாது.",
    ),
    "Book the Foreign Ministry appointment on the official site or eChannelling before you travel.": (
        "යන්න කලින් විදේශ අමාත්‍යාංශ වෙන්කිරීම නිල අඩවියෙන් හෝ eChannelling එකෙන් කරන්න.",
        "செல்வதற்கு முன் வெளிவிவகார அமைச்சு முன்பதிவை அதிகாரப்பூர்வ தளத்தில் அல்லது eChannelling இல் செய்யுங்கள்.",
    ),
    "Book your medical slot at appointment.ntmi.lk BEFORE visiting NTMI. Avoid unbooked morning queues.": (
        "NTMI යන්න කලින් appointment.ntmi.lk හි වෙන්කරන්න. වෙන්කිරීමක් නැති උදෑසන පෝලිම්වලින් ඈත් වන්න.",
        "NTMI செல்வதற்கு முன் appointment.ntmi.lk இல் முன்பதிவு செய்யுங்கள். முன்பதிவு இல்லாத காலை வரிசையைத் தவிர்க்கவும்.",
    ),
    "Private doctor medicals are NOT accepted — only NTMI certificates work for DMT driving licenses.": (
        "පෞද්ගලික වෛද්‍ය සහතික බාර නොගනී. DMT රියදුරු බලපත්‍රයට NTMI පමණයි.",
        "தனியார் மருத்துவர் சான்றிதழ் ஏற்கப்படாது. DMT சாரதி உரிமத்துக்கு NTMI மட்டும்.",
    ),
    "Obtain the NIC application form, attach the ICAO photo slip, and get your GN's signature & seal.": (
        "හැඳුනුම්පත් පෝරමය ගෙන ICAO ඡායාරූප රිසිට්පත අමුණන්න. ග්‍රාම නිලධාරීගේ අත්සන සහ මුද්‍රාව ගන්න.",
        "அடையாள அட்டைப் படிவத்தை எடுத்து ICAO புகைப்பட ரசீதை இணைக்கவும். கிராம அலுவலரின் கையொப்பமும் முத்திரையும் பெறுங்கள்.",
    ),
    "Do NOT bring regular printed studio photos. You must visit an Immigration-authorized studio which uploads your photo digitally and gives you a printed Photo Acknowledgement Receipt.": (
        "සාමාන්‍ය මුද්‍රිත ඡායාරූප ගෙන එන්න එපා. ආගමන දෙපාර්තමේන්තුව අනුමත ස්ටුඩියෝවකින් ඩිජිටල් උඩුගත රිසිට්පත ගන්න.",
        "சாதாரண அச்சிட்ட புகைப்படங்களைக் கொண்டு வராதீர்கள். குடியேற்றத் திணைக்களம் அங்கீகரித்த ஸ்டுடியோவில் டிஜிட்டல் பதிவேற்ற ரசீதைப் பெறுங்கள்.",
    ),
    "Arrive 30 mins early with originals and photocopies sorted in order.": (
        "මුල් පිටපත් සහ ඡායා පිටපත් පිළිවෙලට තබා විනාඩි 30කට කලින් එන්න.",
        "மூலங்களையும் நகல்களையும் வரிசையாக வைத்து 30 நிமிடம் முன் வாருங்கள்.",
    ),
    "Submit details on online.ebmd.rgd.gov.lk. If the record is pre-digitization, visit the Divisional Secretariat where it was originally registered.": (
        "online.ebmd.rgd.gov.lk හි විස්තර යවන්න. වාර්තාව ඩිජිටල් නොවේ නම් එය ලියාපදිංචි වූ ප්‍රාදේශීය ලේකම් කාර්යාලයට යන්න.",
        "online.ebmd.rgd.gov.lk இல் விவரங்களை அனுப்புங்கள். பதிவு டிஜிட்டல் ஆகவில்லை என்றால் அது பதிவான பிரதேச செயலகத்துக்குச் செல்லுங்கள்.",
    ),
    "Fill every previous address carefully; missing a previous GN division delays OIC verification.": (
        "පෙර ලිපින සියල්ල හොඳින් ලියන්න. ග්‍රාම නිලධාරී වසමක් මඟ හැරුණොත් ප්‍රමාදයි.",
        "முந்தைய முகவரிகளைக் கவனமாக நிரப்புங்கள். ஒரு கிராம அலுவலர் பிரிவு விட்டால் தாமதம்.",
    ),
})


def _pick(pair: tuple[str, str], lang: LanguageCode) -> str:
    return pair[0] if lang == LanguageCode.SI else pair[1]


def translate_tree(value, lang: LanguageCode):
    """Swap known English strings. Leave ids, URLs, and unknown text alone."""
    if lang == LanguageCode.EN:
        return value
    if isinstance(value, str):
        pair = PHRASES.get(value)
        return _pick(pair, lang) if pair else value
    if isinstance(value, list):
        return [translate_tree(item, lang) for item in value]
    if isinstance(value, dict):
        return {key: translate_tree(item, lang) for key, item in value.items()}
    return value


def checked_file_note(lang: LanguageCode, checked_on: str) -> str:
    if lang == LanguageCode.SI:
        return f"පරීක්ෂා කළ ගොනුව. අවසන් පරීක්ෂාව {checked_on}."
    if lang == LanguageCode.TA:
        return f"சரிபார்த்த கோப்பு. கடைசி சரிபார்ப்பு {checked_on}."
    return f"Checked file. Last looked at {checked_on}."


def unavailable_reply(lang: LanguageCode) -> str:
    if lang == LanguageCode.SI:
        return "මේ වැඩේ පරීක්ෂා කළ ගොනුවක නැහැ. සජීවී සෙවීම දැන් නැහැ. මම පියවරවල් හෝ ගාස්තුව හදන්නේ නැහැ."
    if lang == LanguageCode.TA:
        return "இந்த வேலை சரிபார்த்த கோப்பில் இல்லை. நேரடித் தேடல் இப்போது இல்லை. படிகளையோ கட்டணத்தையோ நான் உருவாக்க மாட்டேன்."
    return "This errand is not in a checked file, and live lookup is not running. I will not invent the steps or the fee."
