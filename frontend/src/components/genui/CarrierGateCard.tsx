"use client";

import React from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { EvidenceStamp } from "./EvidenceStamp";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenShell, GenTitle, SoftDetails, tone } from "./GenShell";

type CarrierGateData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "carrier_gate" }
>;

export function CarrierGateCard({ data }: { data: CarrierGateData }) {
  const { t } = useI18n();
  return (
    <GenShell toneName="warn">
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <p className={`text-sm font-medium ${tone.warnInk}`}>{t.cards.beforeFare}</p>
      <GenTitle>{data.headline}</GenTitle>
      <p className={`mt-4 rounded-xl border ${tone.warnLine} bg-white px-4 py-4 text-base leading-8 ${tone.warnInk}`}>
        {data.stay_home_rule}
      </p>
      {data.lines.length > 0 ? (
        <SoftDetails summary={t.cards.numbersInFile}>
          {data.lines.map((line) => (
            <div key={line.label} className="space-y-2">
              <p className={`text-base font-semibold ${tone.ink}`}>{line.label}</p>
              {line.phone ? <p className={`font-mono text-sm ${tone.mute}`}>{line.phone}</p> : null}
              <p className={`text-base leading-8 ${tone.mute}`}>{line.detail}</p>
            </div>
          ))}
        </SoftDetails>
      ) : null}
    </GenShell>
  );
}
