"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckSquare, Square } from "lucide-react";
import type { ReadinessPass } from "@/lib/genui-schemas";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenShell, GenTitle, tone } from "./GenShell";

type JourneyLike = {
  service_id: string;
  service_title: string;
  branch_label: string;
  steps: { step_number: number; required_documents: string[]; location: string }[];
};

export function DayOfJourneyCard({
  journey,
  pass,
}: {
  journey?: JourneyLike;
  pass?: ReadinessPass;
}) {
  const { t } = useI18n();
  const storageKey = `ralahami_bag_${journey?.service_id || pass?.pass_id || "trip"}`;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  const items = useMemo(() => {
    const fromPass = pass?.checklist_items ?? [];
    const fromJourney =
      journey?.steps.flatMap((step) => step.required_documents) ?? [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of [...fromPass, ...fromJourney]) {
      if (!item || seen.has(item)) continue;
      seen.add(item);
      out.push(item);
    }
    return out;
  }, [journey, pass]);

  useEffect(() => {
    try {
      const savedBag = localStorage.getItem(storageKey);
      if (savedBag) setChecked(JSON.parse(savedBag));
    } catch {
      // ignore
    }
  }, [storageKey]);

  const toggle = (item: string) => {
    const next = { ...checked, [item]: !checked[item] };
    setChecked(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const savePass = () => {
    const payload: ReadinessPass =
      pass ??
      ({
        widget_type: "readiness_pass",
        pass_id: `PASS-${journey?.service_id || "trip"}`,
        service_title: journey?.service_title || journey?.branch_label || "Civic errand",
        office_destination: journey?.steps.at(-1)?.location || "",
        appointment_needed: false,
        checklist_items: items,
        emergency_fallback: "",
        evidence: "audited",
        evidence_note: "",
      } satisfies ReadinessPass);
    try {
      const existing = JSON.parse(localStorage.getItem("ralahami_saved_passes") || "[]");
      const filtered = existing.filter((p: ReadinessPass) => p.pass_id !== payload.pass_id);
      localStorage.setItem(
        "ralahami_saved_passes",
        JSON.stringify([{ ...payload, checklist_items: items }, ...filtered].slice(0, 10))
      );
      setSaved(true);
      window.dispatchEvent(new Event("ralahami-passes-changed"));
    } catch {
      // ignore
    }
  };

  if (!journey && !pass) return null;

  const done = items.filter((item) => checked[item]).length;
  const destination = pass?.office_destination || journey?.steps.at(-1)?.location || "";
  const title = pass?.service_title || journey?.service_title || journey?.branch_label || "";

  return (
    <GenShell toneName="ok">
      <GenTitle>{t.cards.dayOfTitle}</GenTitle>
      <GenBody>{t.cards.dayOfHint}</GenBody>
      {title ? <p className={`mt-4 text-base font-semibold ${tone.ink}`}>{title}</p> : null}
      {destination ? (
        <p className={`mt-1 text-base ${tone.mute}`}>
          {t.cards.goTo} {destination}.
        </p>
      ) : null}

      {items.length > 0 ? (
        <div className="mt-5">
          <p className={`text-sm font-semibold ${tone.ink}`}>
            {t.cards.bagList} · {t.cards.bagReady}: {done} / {items.length}
          </p>
          <ul className="mt-3 space-y-1">
            {items.map((item) => {
              const on = !!checked[item];
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => toggle(item)}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-base ${
                      on ? `${tone.okInk} line-through` : tone.ink
                    }`}
                  >
                    {on ? (
                      <CheckSquare className="h-5 w-5 shrink-0" />
                    ) : (
                      <Square className="h-5 w-5 shrink-0" />
                    )}
                    <span>{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={savePass}
          className={`rounded-xl ${tone.accent} px-4 py-2.5 text-sm font-semibold`}
        >
          {saved ? t.cards.savedPass : t.cards.savePass}
        </button>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("ralahami-open-passes"))}
          className={`rounded-xl border ${tone.line} bg-white px-4 py-2.5 text-sm font-semibold ${tone.ink}`}
        >
          {t.cards.openPasses}
        </button>
      </div>
    </GenShell>
  );
}
