"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { confirmValidatedGuide } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenMeta, GenShell, GenTitle, SoftDetails, tone } from "./GenShell";

type ValidatedBannerData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "validated_banner" }
>;

export function ValidatedBannerCard({ data }: { data: ValidatedBannerData }) {
  const [helpfulCount, setHelpfulCount] = useState(data.helpful_count);
  const [lastValidated, setLastValidated] = useState(data.last_validated_at);
  const [confirmed, setConfirmed] = useState(false);
  const { t } = useI18n();

  const formattedDate = (() => {
    try {
      return new Date(lastValidated).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return lastValidated.slice(0, 10);
    }
  })();

  const handleConfirm = async () => {
    if (confirmed) return;
    try {
      const updated = await confirmValidatedGuide(data.guidance_id);
      setHelpfulCount(updated.helpful_count);
      setLastValidated(updated.last_validated_at);
      setConfirmed(true);
    } catch {
      // ignore
    }
  };

  return (
    <GenShell toneName="ok">
      <GenMeta>
        {t.cards.confirmedBy} {helpfulCount} · {t.cards.lastCheck} {formattedDate}
      </GenMeta>
      <GenTitle>{data.topic_title}</GenTitle>
      <button
        onClick={handleConfirm}
        disabled={confirmed}
        className={`mt-5 rounded-xl ${tone.accent} px-4 py-2.5 text-sm font-semibold disabled:opacity-60`}
      >
        {confirmed ? t.cards.confirmed : t.cards.stillWorking}
      </button>
      <SoftDetails summary={t.cards.viewSummary}>
        <GenBody>{data.response_summary}</GenBody>
        {data.citizen_tips.length > 0 ? (
          <ul className={`mt-3 space-y-2 text-base leading-8 ${tone.okInk}`}>
            {data.citizen_tips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        ) : null}
        <Link href="/feedback" className={`mt-4 inline-block text-base font-semibold underline underline-offset-4 ${tone.ink}`}>
          {t.cards.allGuides}
        </Link>
      </SoftDetails>
    </GenShell>
  );
}
