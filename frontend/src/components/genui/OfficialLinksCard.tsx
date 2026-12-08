"use client";

import React, { useState } from "react";
import { GenUIWidgetSchema, LanguageCode } from "@/lib/genui-schemas";
import { ExternalLink, Flag } from "lucide-react";
import { FlagBrokenModal } from "@/components/FlagBrokenModal";
import { EvidenceStamp } from "./EvidenceStamp";
import { useI18n } from "@/lib/i18n";
import { GenMeta, GenShell, GenTitle, tone } from "./GenShell";

type OfficialLinksData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "official_links" }
>;

const STATUS_TEXT: Record<string, string> = {
  online: "Working",
  degraded: "Slow",
  broken: "Broken",
  carrier_locked: "Did not work",
  unverified: "Not checked",
};

export function OfficialLinksCard({
  data,
  language,
}: {
  data: OfficialLinksData;
  language: LanguageCode;
}) {
  const [flagTarget, setFlagTarget] = useState<string | null>(null);
  const { t } = useI18n();

  return (
    <GenShell>
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <GenTitle>
          {data.evidence === "audited" ? t.cards.auditedLinks : t.cards.confirmLinks}
        </GenTitle>
        <button
          onClick={() => setFlagTarget("")}
          className={`text-sm font-semibold underline underline-offset-4 ${tone.warnInk}`}
        >
          Flag a broken link
        </button>
      </div>

      <ul className="mt-6 space-y-6">
        {data.contacts.map((c, idx) => (
          <li key={idx} className={`border-t ${tone.line} pt-5 first:border-t-0 first:pt-0`}>
            <p className={`text-lg font-semibold ${tone.ink}`}>{c.label}</p>
            <GenMeta>{STATUS_TEXT[c.status] ?? c.status}</GenMeta>
            {c.url ? (
              <a
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className={`mt-2 inline-flex items-center gap-2 break-all text-base underline underline-offset-4 ${tone.ink}`}
              >
                {c.url}
                <ExternalLink className="h-4 w-4 shrink-0" />
              </a>
            ) : null}
            {c.phone ? <p className={`mt-2 font-mono text-base ${tone.mute}`}>{c.phone}</p> : null}
            {c.carrier_note ? (
              <p className={`mt-2 text-base leading-8 ${tone.warnInk}`}>{c.carrier_note}</p>
            ) : null}
            <button
              onClick={() => setFlagTarget(c.phone || c.url || c.label)}
              className={`mt-3 inline-flex items-center gap-2 text-sm ${tone.mute}`}
            >
              <Flag className="h-3.5 w-3.5" />
              Report this contact
            </button>
          </li>
        ))}
      </ul>

      <FlagBrokenModal
        open={flagTarget !== null}
        serviceId={data.service_id}
        department={data.department}
        defaultTarget={flagTarget || ""}
        language={language}
        onClose={() => setFlagTarget(null)}
      />
    </GenShell>
  );
}
