"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { LanguageCode, RalahamiState } from "@/lib/genui-schemas";

const SCRIPT: Record<RalahamiState, Record<LanguageCode, string[]>> = {
  idle: {
    en: [
      "Pouring plain tea. The chair is yours.",
      "Name the office. The file is on the desk.",
      "Name the office before you pay the bus fare.",
    ],
    si: [
      "තේ එක වත් කරනවා. පුටුව ඔයාගේ.",
      "කාර්යාලය කියන්න. ගොනුව මේසේ තියෙනවා.",
      "බස් ගාස්තුවට කලින් කාර්යාලය කියන්න.",
    ],
    ta: [
      "டீ ஊத்துறேன். நாற்காலி உங்களுடையது.",
      "அலுவலகத்தைச் சொல்லுங்கள். கோப்பு மேசையில் உள்ளது.",
      "பேருந்துக் கட்டணத்துக்கு முன் அலுவலகத்தைச் சொல்லுங்கள்.",
    ],
  },
  listening: {
    en: ["Leaning in. English, Sinhala, or Tamil.", "The pen is down. I am only listening."],
    si: ["කන් දීලා ඉන්නේ. සිංහල හෝ ඉංග්‍රීසි.", "පෑන බිම. මම අහනවා විතරයි."],
    ta: ["சாய்ந்து கேட்கிறேன். தமிழ் அல்லது ஆங்கிலம்.", "பேனா கீழே. நான் கேட்பது மட்டும்."],
  },
  thinking: {
    en: [
      "Adjusting the glasses. Opening the right file.",
      "Reading the checked file, not a guess.",
      "Separating the audited page from a guess.",
    ],
    si: [
      "කණ්ණාඩිය හදනවා. හරි ගොනුව අරිනවා.",
      "පරීක්ෂා කළ ගොනුව කියවනවා. අනුමානයක් නෙවෙයි.",
      "පරීක්ෂා කළ පිටුව අනුමානයෙන් වෙන් කරනවා.",
    ],
    ta: [
      "கண்ணாடியைச் சரிசெய்கிறேன். சரியான கோப்பைத் திறக்கிறேன்.",
      "சரிபார்த்த கோப்பைப் படிக்கிறேன். யூகம் அல்ல.",
      "சரிபார்த்த பக்கத்தை யூகத்திலிருந்து பிரிக்கிறேன்.",
    ],
  },
  reading_doc: {
    en: ["Glasses on. Reading the receipt, not storing it.", "Looking for the department, the fee, and the trap."],
    si: ["කණ්ණාඩිය දාලා. රිසිට් එක කියවනවා. ගබඩා කරන්නේ නැහැ.", "දෙපාර්තමේන්තුව, ගාස්තුව, උගුල හොයනවා."],
    ta: ["கண்ணாடி போட்டு. ரசீதைப் படிக்கிறேன். சேமிக்கவில்லை.", "துறை, கட்டணம், சிக்கல் ஆகியவற்றைத் தேடுகிறேன்."],
  },
  alert: {
    en: ["Pen down. Do not get on the bus yet.", "A trap is on the desk. Read it before the fare."],
    si: ["පෑන බිම. තාම බස් එකට නගින්න එපා.", "උගුලක් මේසේ තියෙනවා. ගාස්තුවට කලින් කියවන්න."],
    ta: ["பேனா கீழே. இன்னும் பேருந்தில் ஏறாதீர்கள்.", "ஒரு சிக்கல் மேசையில் உள்ளது. கட்டணத்துக்கு முன் படியுங்கள்."],
  },
  ready: {
    en: ["Papers are in order. The bag list is yours.", "Show the counter card if the clerk rushes you."],
    si: ["කොල ටික සූදානම්. බෑග් ලැයිස්තුව ඔයාගේ.", "කවුන්ටර් කාඩ් එක පෙන්වන්න, ඔවුන් ඉක්මන් නම්."],
    ta: ["தாட்கள் சரியாக உள்ளன. பைப் பட்டியல் உங்களுடையது.", "எழுத்தர் அவசரப்பட்டால் கவுண்டர் அட்டையைக் காட்டுங்கள்."],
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
