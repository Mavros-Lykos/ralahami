"use client";

import React, { useState } from "react";
import { ReadinessPass } from "@/lib/genui-schemas";
import { EvidenceStamp } from "./EvidenceStamp";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenShell, GenTitle, SoftDetails, tone } from "./GenShell";

export function ReadinessPassCard({ data }: { data: ReadinessPass }) {
  const [savedOffline, setSavedOffline] = useState(false);
  const { t } = useI18n();

  const savePassOffline = () => {
    try {
      const existing = JSON.parse(
        localStorage.getItem("ralahami_saved_passes") || "[]"
      );
      const filtered = existing.filter(
        (p: ReadinessPass) => p.pass_id !== data.pass_id
      );
      localStorage.setItem(
        "ralahami_saved_passes",
        JSON.stringify([data, ...filtered].slice(0, 10))
      );
      setSavedOffline(true);
    } catch {
      // ignore
    }
  };

  return (
    <GenShell toneName="ok">
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <GenTitle>{data.service_title}</GenTitle>
      <GenBody>
        {t.cards.goTo} {data.office_destination}.
      </GenBody>
      <p className={`mt-4 text-base leading-8 ${tone.warnInk}`}>{data.emergency_fallback}</p>
      <button
        onClick={savePassOffline}
        className={`mt-5 rounded-xl ${tone.accent} px-4 py-2.5 text-sm font-semibold`}
      >
        {savedOffline ? t.cards.savedPass : t.cards.savePass}
      </button>
      {data.checklist_items.length > 0 ? (
        <SoftDetails summary={t.cards.bagList} open>
          <ul className={`space-y-2 text-base leading-8 ${tone.ink}`}>
            {data.checklist_items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </SoftDetails>
      ) : null}
    </GenShell>
  );
}
