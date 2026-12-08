"use client";

import React from "react";
import { useI18n } from "@/lib/i18n";
import { tone } from "./GenShell";

const LABEL_KEY = {
  audited: "audited",
  search_grounded: "search",
  citizen_reported: "citizen",
  unknown: "unknown",
} as const;

export function EvidenceStamp({
  evidence,
  note,
}: {
  evidence: string;
  note?: string;
}) {
  const { t } = useI18n();
  const key = LABEL_KEY[evidence as keyof typeof LABEL_KEY] ?? "unknown";
  return (
    <div className="mb-4">
      <p className={`text-sm font-semibold ${tone.ink}`}>{t.stamps[key]}</p>
      {note ? <p className={`mt-1 text-sm leading-6 ${tone.mute}`}>{note}</p> : null}
    </div>
  );
}
