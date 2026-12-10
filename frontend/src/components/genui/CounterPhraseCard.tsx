"use client";

import React, { useState } from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { Check, Copy } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenShell, GenTitle, SoftDetails, tone } from "./GenShell";

type CounterPhraseData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "counter_phrase" }
>;

export function CounterPhraseCard({ data }: { data: CounterPhraseData }) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const { language, t } = useI18n();

  const copyPhrase = async (idx: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // ignore
    }
  };

  const rowsFor = (p: CounterPhraseData["phrases"][number]) => {
    const all = [
      { text: p.sinhala, lang: "si-LK", label: t.cards.sinhala, code: "si" },
      { text: p.tamil, lang: "ta-LK", label: t.cards.tamil, code: "ta" },
      { text: p.english, lang: "en-LK", label: t.cards.english, code: "en" },
    ];
    return [...all].sort((a, b) => Number(b.code === language) - Number(a.code === language));
  };

  return (
    <GenShell>
      <GenTitle>
        {t.cards.whatToSay} {data.department}
      </GenTitle>
      <GenBody>{data.context_note}</GenBody>

      <div className="mt-6 space-y-5">
        {data.phrases.map((p, idx) => (
          <SoftDetails key={idx} summary={p.purpose} open={idx === 0}>
            {rowsFor(p).map((row, rowIdx) => (
              <div key={row.label} className={`rounded-xl border ${tone.line} bg-[#fffdf7] px-4 py-4`}>
                <p className={`text-sm font-medium ${tone.mute}`}>{row.label}</p>
                <p className={`mt-2 text-lg leading-8 ${tone.ink}`}>{row.text}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SpeakButton text={row.text} langTag={row.lang} label={t.cards.readAloud} />
                  <button
                    type="button"
                    onClick={() => copyPhrase(idx * 10 + rowIdx, row.text)}
                    className={`touch-target inline-flex items-center gap-2 rounded-lg border border-[#dccfb2] px-3 text-sm font-semibold ${tone.mute}`}
                  >
                    {copiedIdx === idx * 10 + rowIdx ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copiedIdx === idx * 10 + rowIdx ? t.cards.copied : t.cards.copy}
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
