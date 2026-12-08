"use client";

import React, { useState } from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { Check, Copy, Volume2 } from "lucide-react";
import { GenBody, GenShell, GenTitle, SoftDetails, tone } from "./GenShell";

type CounterPhraseData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "counter_phrase" }
>;

export function CounterPhraseCard({ data }: { data: CounterPhraseData }) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const speak = (text: string, lang: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.92;
    const voice = window.speechSynthesis
      .getVoices()
      .find((item) => item.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (voice) utter.voice = voice;
    window.speechSynthesis.speak(utter);
  };

  const copyPhrase = async (idx: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <GenShell>
      <GenTitle>What to say at {data.department}</GenTitle>
      <GenBody>{data.context_note}</GenBody>

      <div className="mt-6 space-y-5">
        {data.phrases.map((p, idx) => (
          <SoftDetails key={idx} summary={p.purpose} open={idx === 0}>
            {[
              { text: p.sinhala, lang: "si-LK", label: "Sinhala" },
              { text: p.tamil, lang: "ta-LK", label: "Tamil" },
              { text: p.english, lang: "en-LK", label: "English" },
            ].map((row, rowIdx) => (
              <div key={row.label} className={`rounded-xl border ${tone.line} bg-[#f7faf8] px-4 py-4`}>
                <p className={`text-sm font-medium ${tone.mute}`}>{row.label}</p>
                <p className={`mt-2 text-lg leading-8 ${tone.ink}`}>{row.text}</p>
                <div className="mt-3 flex gap-3">
                  <button
                    type="button"
                    onClick={() => speak(row.text, row.lang)}
                    className={`inline-flex items-center gap-2 text-sm font-semibold ${tone.ink}`}
                  >
                    <Volume2 className="h-4 w-4" />
                    Read aloud
                  </button>
                  <button
                    type="button"
                    onClick={() => copyPhrase(idx * 10 + rowIdx, row.text)}
                    className={`inline-flex items-center gap-2 text-sm font-semibold ${tone.mute}`}
                  >
                    {copiedIdx === idx * 10 + rowIdx ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </SoftDetails>
        ))}
      </div>
    </GenShell>
  );
}
