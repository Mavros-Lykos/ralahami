"use client";

import React from "react";

const LABEL: Record<string, string> = {
  audited: "Hand-audited",
  search_grounded: "Search-grounded",
  citizen_reported: "Citizen-reported",
  unknown: "Unknown",
};

const TONE: Record<string, string> = {
  audited: "bg-[#F0FDF4] text-[#14532D] border-[#BBF7D0]",
  search_grounded: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]",
  citizen_reported: "bg-[#EFF6FF] text-[#1E3A8A] border-[#BFDBFE]",
  unknown: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
};

export function EvidenceStamp({
  evidence,
  note,
}: {
  evidence: string;
  note?: string;
}) {
  return (
    <div className="mb-2">
      <span
        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${TONE[evidence] ?? TONE.unknown}`}
      >
        {LABEL[evidence] ?? "Unknown"}
      </span>
      {note ? <p className="mt-1 text-[11px] leading-relaxed text-[#57534E]">{note}</p> : null}
    </div>
  );
}
