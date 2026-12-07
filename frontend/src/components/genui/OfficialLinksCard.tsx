"use client";

import React, { useState } from "react";
import { GenUIWidgetSchema, LanguageCode } from "@/lib/genui-schemas";
import { ExternalLink, Flag, Phone } from "lucide-react";
import { FlagBrokenModal } from "@/components/FlagBrokenModal";
import { EvidenceStamp } from "./EvidenceStamp";

type OfficialLinksData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "official_links" }
>;

const BADGE_STYLE: Record<string, string> = {
  online: "bg-emerald-100 text-emerald-800 border-emerald-200",
  degraded: "bg-amber-100 text-amber-900 border-amber-200",
  broken: "bg-red-100 text-red-900 border-red-200",
  carrier_locked: "bg-orange-100 text-orange-900 border-orange-300",
  unverified: "bg-stone-100 text-stone-700 border-stone-200",
};

const STATUS_TEXT: Record<string, string> = {
  online: "🟢 Working",
  degraded: "🟡 Caution / Slow",
  broken: "🔴 Broken",
  carrier_locked: "⚠️ Carrier-Locked / Fails",
  unverified: "⚪ Unverified",
};

export function OfficialLinksCard({
  data,
  language,
}: {
  data: OfficialLinksData;
  language: LanguageCode;
}) {
  const [flagTarget, setFlagTarget] = useState<string | null>(null);

  return (
    <div className="rounded-2xl border border-[#D6CFC0] bg-white p-4 shadow-sm">
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-[#1C1917]">
          {data.evidence === "audited"
            ? "Audited portals and phone check"
            : "Links to confirm before you travel"}
        </h4>
        <button
          onClick={() => setFlagTarget("")}
          className="inline-flex items-center gap-1 rounded-lg border border-[#C2410C]/30 bg-[#FFF7ED] px-2.5 py-1 text-xs font-semibold text-[#C2410C] hover:bg-[#FFEDD5] cursor-pointer"
        >
          <Flag className="w-3 h-3" />
          Flag Broken Link / Number
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {data.contacts.map((c, idx) => (
          <div
            key={idx}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#EFE7D6] bg-[#FBF7F0] p-3"
          >
            <div>
              <p className="text-xs font-bold text-[#1C1917]">{c.label}</p>
              {c.url && (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#0F3D3E] underline break-all"
                >
                  {c.url}
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              )}
              {c.phone && (
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-mono text-[#44403C]">
                  <Phone className="w-3 h-3" />
                  {c.phone}
                </p>
              )}
              {c.carrier_note && (
                <p className="mt-1 text-[11px] text-[#9A3412]">{c.carrier_note}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${BADGE_STYLE[c.status] ?? BADGE_STYLE.unverified
                  }`}
              >
                {STATUS_TEXT[c.status] ?? c.status}
              </span>
              <button
                onClick={() => setFlagTarget(c.phone || c.url || c.label)}
                title="Report issue with this contact"
                className="rounded-lg p-1.5 text-[#78716C] hover:bg-white hover:text-[#C2410C] cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <FlagBrokenModal
        open={flagTarget !== null}
        onClose={() => setFlagTarget(null)}
        serviceId={data.service_id}
        department={data.department}
        defaultTarget={flagTarget ?? ""}
        language={language}
      />
    </div>
  );
}

