import { LanguageCode } from "@/lib/genui-schemas";

export interface QuickScenario {
  title: string;
  subtitle: string;
  prompt: string;
  badge: string;
}

export const QUICK_SCENARIOS: Record<LanguageCode, QuickScenario[]> = {
  en: [
    {
      title: "A/L certificate attestation",
      subtitle: "Exam department, then Foreign Ministry — teach me the order",
      prompt:
        "Teach me how to get my A/L certificate attested for the Foreign Ministry. What do I bring, which office is first, and what should I not do before I travel?",
      badge: "Education",
    },
    {
      title: "Passport — first time or renewal",
      subtitle: "Immigration appointment and studio photo",
      prompt:
        "Teach me the Sri Lankan passport steps. I am not sure if this is a first application or a renewal. What documents do I bring, and which counter is the wrong one?",
      badge: "Travel",
    },
    {
      title: "National identity card",
      subtitle: "GN, Divisional Secretariat, then DRP",
      prompt:
        "Teach me how to get a National Identity Card. Walk me through Grama Niladhari, Divisional Secretariat, and DRP, and list what goes in the bag.",
      badge: "Identity",
    },
    {
      title: "Driving licence and NTMI medical",
      subtitle: "Medical first, then DMT",
      prompt:
        "Teach me the driving licence process, including the NTMI medical. What must I do before I go to DMT, and what should I carry on the day?",
      badge: "Transport",
    },
    {
      title: "Police clearance certificate",
      subtitle: "Online request and local station check",
      prompt:
        "Teach me how to get a police clearance certificate. What can I do online, when do I visit a station, and what papers should I keep ready?",
      badge: "Clearance",
    },
  ],
  si: [
    {
      title: "A/L සහතිකය සහතික කිරීම",
      subtitle: "විභාග දෙපාර්තමේන්තුව, ඊට පසු විදේශ අමාත්‍යාංශය",
      prompt:
        "විදේශ අමාත්‍යාංශය සඳහා A/L සහතිකය සහතික කරගන්නේ කොහොමද කියලා ඉගැන්වන්න. මොනවද ගේන්නේ, මුලින්ම යන්නේ කොහෙද, යන්න කලින් නොකළ යුතු දේ මොනවද?",
      badge: "අධ්‍යාපනය",
    },
    {
      title: "පාස්පෝට් — පළමු වර හෝ අලුත් කිරීම",
      subtitle: "ආගමන වෙන්කිරීම සහ ස්ටුඩියෝ ඡායාරූපය",
      prompt:
        "ශ්‍රී ලංකා පාස්පෝට් පියවර ඉගැන්වන්න. මේක පළමු අයදුමක්ද අලුත් කිරීමක්ද කියලා මට විශ්වාස නැහැ. මොන ලියකියවිලි ගේන්නද, වැරදි කවුන්ටරය කුමක්ද?",
      badge: "ගමන් බලපත්‍ර",
    },
    {
      title: "ජාතික හැඳුනුම්පත",
      subtitle: "ග්‍රාම නිලධාරී, ප්‍රාදේශීය ලේකම්, ඊට පසු DRP",
      prompt:
        "ජාතික හැඳුනුම්පත හදාගන්නේ කොහොමද කියලා ඉගැන්වන්න. ග්‍රාම නිලධාරී, ප්‍රාදේශීය ලේකම්, DRP පියවර සහ බෑගයට දාන දේ කියන්න.",
      badge: "හැඳුනුම්පත",
    },
    {
      title: "රියදුරු බලපත්‍රය සහ NTMI වෛද්‍ය පරීක්ෂණය",
      subtitle: "මුලින් වෛද්‍ය පරීක්ෂණය, ඊට පසු DMT",
      prompt:
        "NTMI වෛද්‍ය පරීක්ෂණය ඇතුළුව රියදුරු බලපත්‍ර ක්‍රියාවලිය ඉගැන්වන්න. DMT යන්න කලින් මොනවද කරන්නේ, එදාට මොනවද ගේන්නේ?",
      badge: "රියදුරු",
    },
    {
      title: "පොලිස් නිෂ්කාශන සහතිකය",
      subtitle: "මාර්ගගත ඉල්ලීම සහ ප්‍රාදේශීය ස්ථානය",
      prompt:
        "පොලිස් නිෂ්කාශන සහතිකය ගන්නේ කොහොමද කියලා ඉගැන්වන්න. මාර්ගගතව කළ හැකි දේ මොනවද, ස්ථානයට යන්නේ කවදාද, මොන කොළ තියාගන්නද?",
      badge: "නිෂ්කාශනය",
    },
  ],
  ta: [
    {
      title: "A/L சான்றிதழ் அத்தாட்சிப்படுத்தல்",
      subtitle: "பரீட்சைத் திணைக்களம், பிறகு வெளிவிவகார அமைச்சு",
      prompt:
        "வெளிவிவகார அமைச்சுக்கு A/L சான்றிதழை அத்தாட்சிப்படுத்த எப்படி என்று கற்றுக்கொடுங்கள். என்ன எடுக்க வேண்டும், முதலில் எந்த அலுவலகம், செல்வதற்கு முன் என்ன செய்யக்கூடாது?",
      badge: "கல்வி",
    },
    {
      title: "கடவுச்சீட்டு — முதல் முறை அல்லது புதுப்பித்தல்",
      subtitle: "குடியேற்ற முன்பதிவும் ஸ்டுடியோ புகைப்படமும்",
      prompt:
        "இலங்கை கடவுச்சீட்டு படிகளைக் கற்றுக்கொடுங்கள். இது முதல் விண்ணப்பமா புதுப்பித்தலா என்று உறுதியில்லை. எந்த ஆவணங்களை எடுக்க வேண்டும், தவறான கவுண்டர் எது?",
      badge: "பயணம்",
    },
    {
      title: "தேசிய அடையாள அட்டை",
      subtitle: "கிராம அலுவலர், பிரதேச செயலகம், பிறகு DRP",
      prompt:
        "தேசிய அடையாள அட்டை எப்படி பெறுவது என்று கற்றுக்கொடுங்கள். கிராம அலுவலர், பிரதேச செயலகம், DRP படிகளையும் பையில் வைக்க வேண்டியதையும் சொல்லுங்கள்.",
      badge: "அடையாளம்",
    },
    {
      title: "சாரதி அனுமதிப்பத்திரம் மற்றும் NTMI மருத்துவம்",
      subtitle: "முதலில் மருத்துவம், பிறகு DMT",
      prompt:
        "NTMI மருத்துவம் உட்பட சாரதி அனுமதிப்பத்திர செயல்முறையைக் கற்றுக்கொடுங்கள். DMT செல்வதற்கு முன் என்ன செய்ய வேண்டும், அன்று என்ன எடுத்துச் செல்ல வேண்டும்?",
      badge: "போக்குவரத்து",
    },
    {
      title: "பொலிஸ் நற்சான்றிதழ்",
      subtitle: "இணையக் கோரிக்கை மற்றும் உள்ளூர் நிலையம்",
      prompt:
        "பொலிஸ் நற்சான்றிதழ் எப்படி பெறுவது என்று கற்றுக்கொடுங்கள். இணையத்தில் என்ன செய்யலாம், நிலையத்துக்கு எப்போது செல்ல வேண்டும், எந்த ஆவணங்களைத் தயாராக வைத்திருக்க வேண்டும்?",
      badge: "நற்சான்று",
    },
  ],
};
