"use client";

import React from "react";
import { ShieldCheck, AlertTriangle, Search, Users } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { tone } from "./GenShell";

const LABEL_KEY = {
  audited: "audited",
  search_grounded: "search",
  citizen_reported: "citizen",
  unknown: "unknown",
} as const;

const SEAL_STYLE: Record<string, { color: string; Icon: typeof ShieldCheck }> = {
  audited: { color: "text-[#1b4d2e] border-[#1b4d2e]", Icon: ShieldCheck },
  search_grounded: { color: "text-[#0e4a3c] border-[#0e4a3c]", Icon: Search },
  citizen_reported: { color: "text-[#7c2d12] border-[#7c2d12]", Icon: Users },
  unknown: { color: "text-[#9a3412] border-[#9a3412]", Icon: AlertTriangle },
};

/**
 * The audit seal. It imprints itself on the page like a rubber stamp —
 * the one motion the whole desk shares, so a citizen learns:
 * "this mark is where trust lives."
 */
export function EvidenceStamp({
  evidence,
  note,
}: {
  evidence: string;
  note?: string;
}) {
  const { t } = useI18n();
  const key = LABEL_KEY[evidence as keyof typeof LABEL_KEY] ?? "unknown";
  const style = SEAL_STYLE[key] ?? SEAL_STYLE.unknown;

  return (
    <div className="mb-5 flex items-start gap-3">
      <span className={`seal seal-imprint seal-glow mt-0.5 shrink-0 ${style.color} bg-white/70`}>
        <style.Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
        {t.stamps[key]}
      </span>
      {note ? <p className={`pt-0.5 text-sm leading-6 ${tone.mute}`}>{note}</p> : null}
    </div>
  );
}
