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
      subtitle: "Exam department and Foreign Ministry",
      prompt: "How do I get my A/L certificate attested?",
      badge: "Education",
    },
    {
      title: "Passport application / renewal",
      subtitle: "Department of Immigration",
      prompt: "How do I apply for or renew my Sri Lankan passport?",
      badge: "Travel",
    },
    {
      title: "Driving licence and NTMI medical",
      subtitle: "NTMI and DMT Werahera",
      prompt: "What is the process for driving licence renewal and the NTMI medical?",
      badge: "Transport",
    },
    {
      title: "National identity card",
      subtitle: "Grama Niladhari, Divisional Secretariat, DRP",
      prompt: "How do I get a National Identity Card?",
      badge: "Identity",
    },
  ],
  si: [
    {
      title: "A/L සහතිකය සහතික කිරීම",
      subtitle: "විභාග දෙපාර්තමේන්තුව සහ විදේශ අමාත්‍යාංශය",
      prompt: "A/L සහතිකය සහතික කරගන්නේ කොහොමද?",
      badge: "අධ්‍යාපනය",
    },
    {
      title: "විදේශ ගමන් බලපත්‍රය",
      subtitle: "ආගමන විගමන දෙපාර්තමේන්තුව",
      prompt: "පාස්පෝට් එකක් ගන්න හෝ අලුත් කරන්නේ කොහොමද?",
      badge: "ගමන් බලපත්‍ර",
    },
    {
      title: "රියදුරු බලපත්‍රය සහ NTMI වෛද්‍ය පරීක්ෂණය",
      subtitle: "NTMI සහ DMT වේරහැර",
      prompt: "රියදුරු බලපත්‍රය අලුත් කරන්න NTMI medical එක ගන්න විදිය කියන්න.",
      badge: "රියදුරු",
    },
    {
      title: "ජාතික හැඳුනුම්පත",
      subtitle: "ග්‍රාම නිලධාරී, ප්‍රාදේශීය ලේකම්, DRP",
      prompt: "ජාතික හැඳුනුම්පත හදාගන්නේ කොහොමද?",
      badge: "හැඳුනුම්පත",
    },
  ],
  ta: [
    {
      title: "A/L சான்றிதழ் அத்தாட்சிப்படுத்தல்",
      subtitle: "பரீட்சைத் திணைக்களம் மற்றும் வெளிவிவகார அமைச்சு",
      prompt: "எனது A/L சான்றிதழை அத்தாட்சிப்படுத்த என்ன செய்ய வேண்டும்?",
      badge: "கல்வி",
    },
    {
      title: "இலங்கை கடவுச்சீட்டு",
      subtitle: "குடியகல்வு மற்றும் குடியகப்புத் திணைக்களம்",
      prompt: "கடவுச்சீட்டு விண்ணப்பிக்க அல்லது புதுப்பிக்க என்ன செய்ய வேண்டும்?",
      badge: "பயணம்",
    },
    {
      title: "சாரதி அனுமதிப்பத்திரம் மற்றும் NTMI மருத்துவம்",
      subtitle: "NTMI மற்றும் DMT",
      prompt: "சாரதி அனுமதிப்பத்திரம் மற்றும் NTMI மருத்துவ சோதனை செயல்முறை என்ன?",
      badge: "போக்குவரத்து",
    },
    {
      title: "தேசிய அடையாள அட்டை",
      subtitle: "கிராம சேவகர், பிரதேச செயலகம், DRP",
      prompt: "தேசிய அடையாள அட்டை எவ்வாறு பெறுவது?",
      badge: "அடையாளம்",
    },
  ],
};
