"use client";

import React, { useState } from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { Volume2, Copy, Check, MessageSquareQuote } from "lucide-react";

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
    <div className="rounded-2xl border border-[#D6CFC0] bg-[#FCFBF8] p-4 shadow-sm">
      <div className="flex items-center gap-2 text-[#0F3D3E]">
        <MessageSquareQuote className="w-4 h-4" />
        <h4 className="text-sm font-bold">
          What to Say / Show at the Counter · {data.department}
        </h4>
      </div>
      <p className="mt-1 text-xs text-[#57534E]">{data.context_note}</p>
      <p className="mt-1 text-[11px] text-[#57534E]">
        Show this screen to the clerk. If the spoken voice sounds wrong, the words on the card are the instruction.
      </p>

      <div className="mt-3 space-y-3">
        {data.phrases.map((p, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[#E5DEC9] bg-white p-3 space-y-2"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
              {p.purpose}
            </p>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-start justify-between gap-2 rounded-lg bg-[#FBF7F0] p-2">
                <p className="font-semibold text-[#1C1917]">{p.sinhala}</p>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => speak(p.sinhala, "si-LK")}
                    title="Read Sinhala aloud (on-device)"
                    className="rounded-md p-1 text-[#0F3D3E] hover:bg-white cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => copyPhrase(idx * 10 + 1, p.sinhala)}
                    className="rounded-md p-1 text-[#57534E] hover:bg-white cursor-pointer"
                  >
                    {copiedIdx === idx * 10 + 1 ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-start justify-between gap-2 rounded-lg bg-[#FBF7F0] p-2">
                <p className="font-semibold text-[#1C1917]">{p.tamil}</p>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => speak(p.tamil, "ta-LK")}
                    title="Read Tamil aloud (on-device)"
                    className="rounded-md p-1 text-[#0F3D3E] hover:bg-white cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => copyPhrase(idx * 10 + 2, p.tamil)}
                    className="rounded-md p-1 text-[#57534E] hover:bg-white cursor-pointer"
                  >
                    {copiedIdx === idx * 10 + 2 ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-start justify-between gap-2 rounded-lg bg-[#F3FAF8] p-2">
                <p className="text-[#0F3D3E] font-medium">{p.english}</p>
                <button
                  onClick={() => speak(p.english, "en-LK")}
                  title="Read English aloud (on-device)"
                  className="rounded-md p-1 text-[#0F3D3E] hover:bg-white cursor-pointer shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

