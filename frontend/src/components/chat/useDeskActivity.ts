"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { LanguageCode, RalahamiState } from "@/lib/genui-schemas";

const SCRIPT: Record<RalahamiState, Record<LanguageCode, string[]>> = {
  idle: {
    en: [
      "Pouring plain tea. The chair is yours.",
      "Name the office. Leave the queue number at home.",
      "Bus fare waits. The file comes first.",
      "No rush. Tell me which counter is eating your day.",
    ],
    si: [
      "තේ එක වත් කරනවා. පුටුව ඔයාගේ.",
      "කාර්යාලය කියන්න. පෝලිම් අංකය ගෙදර තියන්න.",
      "බස් ගාස්තුව ඉන්න. ගොනුව කලින්.",
      "කලබල නැහැ. මොන කවුන්ටරයේ දවස කා දානවද කියන්න.",
    ],
    ta: [
      "டீ ஊத்துறேன். நாற்காலி உங்களுடையது.",
      "அலுவலகத்தைச் சொல்லுங்கள். வரிசை எண்ணை வீட்டிலேயே விடுங்கள்.",
      "பேருந்துக் கட்டணம் காத்திருக்கட்டும். கோப்பு முதலில்.",
      "அவசரமில்லை. எந்தக் கவுண்டர் உங்கள் நாளைத் தின்கிறது என்று சொல்லுங்கள்.",
    ],
  },
  listening: {
    en: [
      "Leaning in. English, Sinhala, or Tamil.",
      "The pen is down. I am only listening.",
      "Say it the way you would tell an uncle — I will find the file.",
    ],
    si: [
      "කන් දීලා ඉන්නේ. සිංහල හෝ ඉංග්‍රීසි.",
      "පෑන බිම. මම අහනවා විතරයි.",
      "මාමාට කියන විදිහට කියන්න — ගොනුව හොයනවා.",
    ],
    ta: [
      "சாய்ந்து கேட்கிறேன். தமிழ் அல்லது ஆங்கிலம்.",
      "பேனா கீழே. நான் கேட்பது மட்டும்.",
      "மாமாவிடம் சொல்வது போல சொல்லுங்கள் — கோப்பைத் தேடுகிறேன்.",
    ],
  },
  thinking: {
    en: [
      "Adjusting the glasses. Opening the right file.",
      "Reading the checked file, not a guess from last year.",
      "Separating the audited page from a rumour.",
      "If the fee is not printed here, I will not invent one.",
    ],
    si: [
      "කණ්ණාඩිය හදනවා. හරි ගොනුව අරිනවා.",
      "පරීක්ෂා කළ ගොනුව කියවනවා. පසුගිය අවුරුද්දේ අනුමානයක් නෙවෙයි.",
      "පරීක්ෂා කළ පිටුව කටකතාවෙන් වෙන් කරනවා.",
      "ගාස්තුව මෙතන මුද්‍රණය වෙලා නැත්නම් හදන්නේ නැහැ.",
    ],
    ta: [
      "கண்ணாடியைச் சரிசெய்கிறேன். சரியான கோப்பைத் திறக்கிறேன்.",
      "சரிபார்த்த கோப்பைப் படிக்கிறேன். கடந்த ஆண்டு யூகம் அல்ல.",
      "சரிபார்த்த பக்கத்தை வதந்தியிலிருந்து பிரிக்கிறேன்.",
      "கட்டணம் இங்கே அச்சிடப்படவில்லை என்றால் கற்பனை செய்யமாட்டேன்.",
    ],
  },
  reading_doc: {
    en: [
      "Glasses on. Reading the receipt, not storing it.",
      "Looking for the department, the date, and the trap in small type.",
      "Fine print first. Then we talk about the bus.",
    ],
    si: [
      "කණ්ණාඩිය දාලා. රිසිට් එක කියවනවා. ගබඩා කරන්නේ නැහැ.",
      "දෙපාර්තමේන්තුව, දිනය, කුඩා අකුරුවල උගුල හොයනවා.",
      "කුඩා අකුරු කලින්. ඊට පස්සේ බස් එක ගැන කතා කරමු.",
    ],
    ta: [
      "கண்ணாடி போட்டு. ரசீதைப் படிக்கிறேன். சேமிக்கவில்லை.",
      "துறை, தேதி, சிறிய எழுத்தில் உள்ள சிக்கலைத் தேடுகிறேன்.",
      "சிறிய எழுத்து முதலில். பிறகு பேருந்தைப் பேசுவோம்.",
    ],
  },
  alert: {
    en: [
      "Pen down. Do not get on the bus yet.",
      "A trap is on the desk. Read it before the fare.",
      "I would rather spoil your morning than waste your leave day.",
    ],
    si: [
      "පෑන බිම. තාම බස් එකට නගින්න එපා.",
      "උගුලක් මේසේ තියෙනවා. ගාස්තුවට කලින් කියවන්න.",
      "උදේ කාඩ් කරනවාට වඩා නිවාඩු දවස නාස්ති වෙන එක අකමැතියි.",
    ],
    ta: [
      "பேனா கீழே. இன்னும் பேருந்தில் ஏறாதீர்கள்.",
      "ஒரு சிக்கல் மேசையில் உள்ளது. கட்டணத்துக்கு முன் படியுங்கள்.",
      "காலையைக் கெடுப்பதை விட உங்கள் விடுமுறை நாளை வீணாக்குவதை விரும்பமாட்டேன்.",
    ],
  },
  ready: {
    en: [
      "Papers are in order. The bag list is yours.",
      "Show the counter card if the clerk rushes you.",
      "Go with the card in hand — not with a half-remembered rumour.",
    ],
    si: [
      "කොල ටික සූදානම්. බෑග් ලැයිස්තුව ඔයාගේ.",
      "කවුන්ටර් කාඩ් එක පෙන්වන්න, ඔවුන් ඉක්මන් නම්.",
      "කාඩ් එක අතේ තියාගෙන යන්න — අඩක් මතක තියෙන කටකතාවකට නෙවෙයි.",
    ],
    ta: [
      "தாட்கள் சரியாக உள்ளன. பைப் பட்டியல் உங்களுடையது.",
      "எழுத்தர் அவசரப்பட்டால் கவுண்டர் அட்டையைக் காட்டுங்கள்.",
      "அட்டையுடன் செல்லுங்கள் — பாதி நினைவில் உள்ள வதந்தியுடன் அல்ல.",
    ],
  },
};

export function useDeskActivity(
  state: RalahamiState,
  language: LanguageCode,
  _thinkingSteps: { step: string; status: string }[]
) {
  const reduce = useReducedMotion();
  const lines = SCRIPT[state][language];
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
    if (reduce) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % lines.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [state, language, lines.length, reduce]);

  return lines[index % lines.length];
}
