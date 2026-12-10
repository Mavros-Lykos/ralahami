"use client";

import React from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { SpeakButton } from "@/components/SpeakButton";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenMeta, GenShell, GenTitle, tone } from "./GenShell";

type ReceiptDiagnosisData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "receipt_diagnosis" }
>;

export function ReceiptDiagnosisCard({ data }: { data: ReceiptDiagnosisData }) {
  const { t } = useI18n();
  return (
    <GenShell>
      <GenMeta>{t.cards.scanMeta}</GenMeta>
      <GenTitle>{data.document_type}</GenTitle>
      <GenBody>
        {t.cards.issuedBy} {data.issuing_department}.
      </GenBody>
      <div className="mt-6 space-y-4">
        <div>
          <p className={`text-sm font-medium ${tone.mute}`}>{t.cards.whereYouAre}</p>
          <p className={`mt-1 text-lg font-semibold ${tone.ink}`}>{data.detected_stage}</p>
        </div>
        <div>
          <p className={`text-sm font-medium ${tone.mute}`}>{t.cards.nextMove}</p>
          <p className={`mt-1 text-lg font-semibold ${tone.okInk}`}>{data.next_critical_action}</p>
          <div className="mt-3">
            <SpeakButton text={data.next_critical_action} />
          </div>
        </div>
      </div>
      {data.missing_warnings.length > 0 ? (
        <ul className={`mt-6 space-y-2 text-base leading-8 ${tone.warnInk}`}>
          {data.missing_warnings.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      ) : null}
    </GenShell>
  );
}
