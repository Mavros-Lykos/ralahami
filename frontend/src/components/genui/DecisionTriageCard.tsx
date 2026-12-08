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
            className={`block w-full rounded-xl border ${tone.line} bg-[#f7faf8] px-5 py-4 text-left`}
          >
            <span className={`block text-lg font-semibold ${tone.ink}`}>{opt.label}</span>
            {opt.sublabel ? (
              <span className={`mt-2 block text-base leading-7 ${tone.mute}`}>{opt.sublabel}</span>
            ) : null}
          </button>
        ))}
      </div>
    </GenShell>
  );
}
