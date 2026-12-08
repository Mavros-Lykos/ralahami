"use client";

import React from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { EvidenceStamp } from "./EvidenceStamp";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenShell, GenTitle, SoftDetails, tone } from "./GenShell";

type TrapAlertData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "trap_alert" }
>;

export function TrapAlertCard({ data }: { data: TrapAlertData }) {
  const { t } = useI18n();
  const [first, ...rest] = data.traps;

  return (
    <GenShell toneName="warn">
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <GenTitle>{t.cards.trapTitle}</GenTitle>
      {first ? (
        <div className="mt-5 space-y-3">
          <p className={`text-lg font-semibold leading-snug ${tone.warnInk}`}>{first.title}</p>
          <GenBody>{first.description}</GenBody>
          <p className={`rounded-xl border border-[#b7d4c4] ${tone.okPaper} px-4 py-4 text-base leading-8 ${tone.okInk}`}>
            {first.workaround}
          </p>
        </div>
      ) : null}
      {rest.length > 0 ? (
        <SoftDetails summary={`${rest.length} more warning${rest.length === 1 ? "" : "s"}`}>
          {rest.map((trap) => (
            <div key={trap.id} className="space-y-2">
              <p className={`text-base font-semibold ${tone.warnInk}`}>{trap.title}</p>
              <p className={`text-base leading-8 ${tone.mute}`}>{trap.description}</p>
              <p className={`text-base leading-8 ${tone.okInk}`}>{trap.workaround}</p>
            </div>
          ))}
        </SoftDetails>
      ) : null}
    </GenShell>
  );
}
