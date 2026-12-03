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
      title: "A/L Certificate → Foreign Ministry",
      subtitle: "Exam Dept receipt, Suhurupaya appointment & Mobitel trap",
      prompt:
        "I went to the Exam Department and got a receipt to get my A/L certificate attested by the Foreign Ministry. The phone numbers don't work and 1919 confused me. What do I do?",
      badge: "Most Urgent",
    },
    {
      title: "Passport Application / Renewal",
      subtitle: "Studio photo code, regional appointments & fees",
      prompt: "How do I apply for or renew my Sri Lankan passport without wasting a trip?",
      badge: "Travel",
    },
    {
      title: "Driving License + NTMI Medical",
      subtitle: "Medical booking & DMT Werahera rules",
      prompt: "What is the exact process for driving license renewal and NTMI medical?",
      badge: "Transport",
    },
    {
      title: "National ID (NIC) Help",
      subtitle: "Grama Niladhari, Divisional Secretariat & DRP",
      prompt: "How do I get a National Identity Card (NIC) via DRP one-day or normal service?",
      badge: "Identity",
    },
  ],
  si: [
    {
      title: "A/L සහතිකය විදේශ කටයුතු අමාත්‍යාංශයෙන් සහතික කිරීම",
      subtitle: "විභාග දෙපාර්තමේන්තු රිසිට් එක සහ සුහුරුපාය appointment නීති",
      prompt:
        "මට A/L සහතිකය Foreign Ministry එකෙන් certify කරගන්න ඕනෙ. විභාග දෙපාර්තමේන්තුවෙන් රිසිට් එක ගත්තා, ඒත් නොම්බර වැඩ නෑ.",
      badge: "බහුලම ප්‍රශ්නය",
    },
    {
      title: "විදේශ ගමන් බලපත්‍රය (Passport)",
      subtitle: "Photo studio කේතය සහ online appointment",
      prompt: "පාස්පෝට් එකක් ගන්න හෝ අලුත් කරන්න යන්න ඕනෙ. හරිම විදිය මොකක්ද?",
      badge: "ගමන් බලපත්‍ර",
    },
    {
      title: "රියදුරු බලපත්‍රය සහ NTMI වෛද්‍ය පරීක්ෂණය",
      subtitle: "වේරහැර යන්න කලින් NTMI වෙන්කරගැනීම",
      prompt: "රියදුරු බලපත්‍රය අලුත් කරන්න NTMI medical එක ගන්න විදිය කියන්න.",
      badge: "රියදුරු",
    },
    {
      title: "ජාතික හැඳුනුම්පත (NIC)",
      subtitle: "ග්‍රාම නිලධාරී සහ DRP බත්තරමුල්ල",
      prompt: "ජාතික හැඳුනුම්පත (NIC) හදාගන්නේ කොහොමද?",
      badge: "හැඳුනුම්පත",
    },
  ],
  ta: [
    {
      title: "A/L சான்றிதழ் வெளிவிவகார அமைச்சு அத்தாட்சிப்படுத்தல்",
      subtitle: "பரீட்சை திணைக்கள ரசீது & சுஹுருபாய முன்பதிவு",
      prompt:
        "எனது A/L சான்றிதழை வெளிவிவகார அமைச்சில் அத்தாட்சிப்படுத்த வேண்டும். சரியான வழிமுறை என்ன?",
      badge: "முக்கியம்",
    },
    {
      title: "இலங்கை கடவுச்சீட்டு (Passport)",
      subtitle: "புகைப்பட ஸ்டுடியோ & ஆன்லைன் முன்பதிவு",
      prompt: "கடவுச்சீட்டு விண்ணப்பிக்க அல்லது புதுப்பிக்க என்ன செய்ய வேண்டும்?",
      badge: "பயணம்",
    },
    {
      title: "சாரதி அனுமதிப்பத்திரம் & NTMI மருத்துவம்",
      subtitle: "NTMI முன்பதிவு & DMT",
      prompt: "சாரதி அனுமதிப்பத்திரம் மற்றும் NTMI மருத்துவ சோதனை செயல்முறை என்ன?",
      badge: "போக்குவரத்து",
    },
    {
      title: "தேசிய அடையாள அட்டை (NIC)",
      subtitle: "கிராம சேவகர் & DRP",
      prompt: "தேசிய அடையாள அட்டை (NIC) எவ்வாறு பெறுவது?",
      badge: "அடையாளம்",
    },
  ],
};

