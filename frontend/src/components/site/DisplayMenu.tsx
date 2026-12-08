"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useAppearance, type MotionChoice, type TextScale, type ThemeChoice } from "@/lib/appearance";

const LABELS = {
  en: {
    display: "Display",
    theme: "Appearance",
    light: "Light",
    dark: "Dark",
    system: "Device",
    text: "Text size",
    md: "Default",
    lg: "Large",
    xl: "Larger",
    motion: "Motion",
    full: "On",
    reduce: "Reduce",
  },
  si: {
    display: "පෙනුම",
    theme: "තේමාව",
    light: "එළිය",
    dark: "අඳුර",
    system: "උපාංගය",
    text: "අකුරු ප්‍රමාණය",
    md: "සාමාන්‍ය",
    lg: "ලොකු",
    xl: "වඩා ලොකු",
    motion: "චලනය",
    full: "ඇත",
    reduce: "අඩු",
  },
  ta: {
    display: "காட்சி",
    theme: "தோற்றம்",
    light: "வெளிச்சம்",
    dark: "இருள்",
    system: "சாதனம்",
    text: "எழுத்து அளவு",
    md: "இயல்பு",
    lg: "பெரியது",
    xl: "இன்னும் பெரியது",
    motion: "அசைவு",
    full: "உண்டு",
    reduce: "குறைவு",
  },
};

function Choice<T extends string>({
  value,
  current,
  onPick,
  label,
}: {
  value: T;
  current: T;
  onPick: (value: T) => void;
  label: string;
}) {
  const selected = value === current;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onPick(value)}
      className={`rounded-full px-3 py-1 text-xs ${
        selected ? "bg-[#0F3D3E] text-white" : "bg-transparent text-inherit hover:bg-black/5"
      }`}
    >
      {label}
    </button>
  );
}

export function DisplayMenu() {
  const { language } = useI18n();
  const labels = LABELS[language];
  const { theme, text, motion, setTheme, setText, setMotion } = useAppearance();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className="rounded-xl border border-[#D6CFC0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917]"
      >
        {labels.display}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label={labels.display}
          className="absolute right-0 z-40 mt-2 w-64 rounded-2xl border border-[#E5DEC9] bg-[#FBF7F0] p-3 text-[#1C1917] shadow-sm"
        >
          <p className="text-xs font-semibold">{labels.theme}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {(["light", "dark", "system"] as ThemeChoice[]).map((item) => (
              <Choice key={item} value={item} current={theme} onPick={setTheme} label={labels[item]} />
            ))}
          </div>
          <p className="mt-3 text-xs font-semibold">{labels.text}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {(["md", "lg", "xl"] as TextScale[]).map((item) => (
              <Choice key={item} value={item} current={text} onPick={setText} label={labels[item]} />
            ))}
          </div>
          <p className="mt-3 text-xs font-semibold">{labels.motion}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {(["system", "reduce"] as MotionChoice[]).map((item) => (
              <Choice
                key={item}
                value={item}
                current={motion}
                onPick={setMotion}
                label={item === "system" ? labels.full : labels.reduce}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
