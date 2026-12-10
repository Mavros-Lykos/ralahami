"use client";

import React, { useId, useState } from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { EvidenceStamp } from "./EvidenceStamp";
import { useI18n } from "@/lib/i18n";
import { tone } from "./GenShell";

export type SourceInconsistencyData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "source_inconsistency" }
>;

function inconsistencyKey(data: SourceInconsistencyData, index: number) {
  return `${data.service_id}-${data.topic}-${index}`;
}

function PanelBody({ data }: { data: SourceInconsistencyData }) {
  const { t } = useI18n();

  return (
    <div className="space-y-4 px-1 pb-1 pt-2">
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <p className={`text-sm font-semibold ${tone.warnInk}`}>{data.headline}</p>
      <p className={`text-sm ${tone.mute}`}>{data.topic}</p>
      <ul className="space-y-3">
        {data.claims.map((claim) => (
          <li
            key={`${claim.source_label}-${claim.statement.slice(0, 40)}`}
            className={`rounded-xl border ${tone.warnLine} bg-[#fff9ed] px-3 py-3 text-sm leading-relaxed ${tone.warnInk}`}
          >
            <p>{claim.according_to}</p>
            {claim.url ? (
              <a
                href={claim.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-1.5 inline-block text-sm underline underline-offset-4 ${tone.ink}`}
              >
                {claim.source_label}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      <SuggestionsList suggestions={data.suggestions} label={t.cards.inconsistencySuggestions} />
    </div>
  );
}

/** Single card kept for GenUIRenderer — collapsed by default inside the section pattern. */
export function SourceInconsistencyCard({ data }: { data: SourceInconsistencyData }) {
  return <SourceInconsistencySection items={[data]} />;
}

/** Answer-first: disagreements stay collapsed; reveal one dropdown at a time. */
export function SourceInconsistencySection({ items }: { items: SourceInconsistencyData[] }) {
  const { t } = useI18n();
  const baseId = useId();
  const [visibleCount, setVisibleCount] = useState(1);
  const [openKey, setOpenKey] = useState<string | null>(null);

  if (!items.length) return null;

  const visible = items.slice(0, Math.min(visibleCount, items.length));
  const hasMore = visibleCount < items.length;

  return (
    <section
      className={`mt-2 rounded-xl border ${tone.warnLine} bg-[#fffdf7] px-3 py-3 sm:px-4`}
      aria-label={t.cards.inconsistencyTitle}
    >
      <p className={`text-sm font-semibold ${tone.ink}`}>{t.cards.inconsistencyTitle}</p>
      <p className={`mt-1 text-xs leading-relaxed ${tone.mute}`}>{t.cards.inconsistencyHint}</p>

      <ul className="mt-3 space-y-2">
        {visible.map((data, index) => {
          const key = inconsistencyKey(data, index);
          const isOpen = openKey === key;
          const summary = data.topic.trim() || data.headline;
          const panelId = `${baseId}-${index}`;

          return (
            <li key={key}>
              <div className={`overflow-hidden rounded-lg border ${tone.line} bg-[#faf7ef]`}>
                <button
                  type="button"
                  id={`${panelId}-trigger`}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenKey(isOpen ? null : key)}
                  className={`touch-target flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm font-semibold ${tone.ink}`}
                >
                  <span className="min-w-0 flex-1 leading-snug">{summary}</span>
                  <span className={`shrink-0 text-xs font-medium ${tone.mute}`}>
                    {isOpen ? t.cards.inconsistencyHide : t.cards.inconsistencyShow}
                  </span>
                </button>
                {isOpen ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={`${panelId}-trigger`}
                    className="border-t border-[#dccfb2] px-2 pb-3"
                  >
                    <PanelBody data={data} />
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      {hasMore ? (
        <button
          type="button"
          onClick={() => setVisibleCount((n) => Math.min(n + 1, items.length))}
          className={`touch-target mt-3 w-full rounded-lg border border-dashed ${tone.line} bg-white px-3 py-2.5 text-sm font-semibold ${tone.ink} transition hover:border-[#0e4a3c]`}
        >
          {t.cards.inconsistencyShowAnother}
        </button>
      ) : null}
    </section>
  );
}

function SuggestionsList({ suggestions, label }: { suggestions: string[]; label: string }) {
  if (!suggestions.length) return null;
  return (
    <div className="space-y-2">
      <p className={`text-sm font-semibold ${tone.okInk}`}>{label}</p>
      <ul className={`list-disc space-y-1.5 pl-5 text-sm leading-relaxed ${tone.mute}`}>
        {suggestions.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </div>
  );
}