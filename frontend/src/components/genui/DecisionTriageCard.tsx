"use client";

import React from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { GenBody, GenShell, GenTitle, tone } from "./GenShell";

type DecisionTriageData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "decision_triage" }
>;

export function DecisionTriageCard({
  data,
  onSelect,
}: {
  data: DecisionTriageData;
  onSelect: (prompt: string) => void;
}) {
  return (
    <GenShell>
      <GenTitle>{data.question}</GenTitle>
      <GenBody>{data.context_note}</GenBody>
      <div className="mt-6 space-y-3">
        {data.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.prompt_reply)}
            className={`group block w-full rounded-xl border ${tone.line} bg-[#faf7ef] px-5 py-4 text-left transition hover:-translate-y-0.5 hover:border-[#0e4a3c] hover:shadow-[0_8px_20px_-10px_rgba(14,74,60,0.35)]`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className={`block text-lg font-semibold ${tone.ink}`}>{opt.label}</span>
              <span aria-hidden className={`${tone.faint} transition group-hover:translate-x-0.5 group-hover:text-[#0e4a3c]`}>→</span>
            </span>
            {opt.sublabel ? (
              <span className={`mt-2 block text-base leading-7 ${tone.mute}`}>{opt.sublabel}</span>
            ) : null}
          </button>
        ))}
      </div>
    </GenShell>
  );
}
