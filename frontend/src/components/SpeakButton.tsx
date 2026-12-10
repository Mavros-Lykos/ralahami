"use client";

import React, { useEffect, useState } from "react";
import { Volume2, Square } from "lucide-react";
import type { LanguageCode } from "@/lib/genui-schemas";
import { canSpeak, speakText, stopSpeaking } from "@/lib/speak";
import { useI18n } from "@/lib/i18n";

export function SpeakButton({
  text,
  language,
  langTag,
  label,
}: {
  text: string;
  language?: LanguageCode;
  langTag?: string;
  label?: string;
}) {
  const { language: uiLang, t } = useI18n();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (speaking) stopSpeaking();
    };
  }, [speaking]);

  if (!text.trim()) return null;

  const start = () => {
    if (!canSpeak()) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const ok = speakText(text, langTag || language || uiLang);
    setSpeaking(ok);
    if (ok && typeof window !== "undefined") {
      const check = window.setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          setSpeaking(false);
          window.clearInterval(check);
        }
      }, 250);
    }
  };

  return (
    <button
      type="button"
      onClick={start}
      className="touch-target inline-flex items-center gap-2 rounded-lg border border-[#dccfb2] px-3 text-sm font-semibold text-[#132c26]"
      aria-pressed={speaking}
    >
      {speaking ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-4 w-4" />}
      {speaking ? t.cards.stopSpeaking : label || t.cards.listen}
    </button>
  );
}
