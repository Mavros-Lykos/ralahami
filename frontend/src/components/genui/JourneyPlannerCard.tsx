"use client";

import React, { useEffect, useState } from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import {
  CheckSquare,
  ExternalLink,
  Square,
} from "lucide-react";
import {
  buildWhatsAppChecklistUrl,
  downloadCalendarReminder,
} from "@/lib/exports";
import { EvidenceStamp } from "./EvidenceStamp";
import { useI18n } from "@/lib/i18n";
import {
  GenBody,
  GenMeta,
  GenShell,
  GenTitle,
  PlacePicture,
  SoftDetails,
  tone,
} from "./GenShell";

type JourneyPlannerData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "journey_planner" }
>;

export function JourneyPlannerCard({ data }: { data: JourneyPlannerData }) {
  const { t } = useI18n();
  const storageKey = `ralahami_bag_${data.service_id}`;
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [openStep, setOpenStep] = useState(data.steps[0]?.step_number ?? 1);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setCheckedDocs(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, [storageKey]);

  const toggleDoc = (key: string) => {
    const next = { ...checkedDocs, [key]: !checkedDocs[key] };
    setCheckedDocs(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const allDocKeys = data.steps.flatMap((s) =>
    s.required_documents.map((d) => `${s.step_number}:${d}`)
  );
  const doneCount = allDocKeys.filter((k) => checkedDocs[k]).length;

  return (
    <GenShell>
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <GenMeta>
        {data.evidence === "audited"
          ? t.cards.auditedJourney
          : data.evidence === "search_grounded"
            ? t.cards.searchDraft
            : data.evidence === "citizen_reported"
              ? t.cards.citizenJourney
              : t.cards.notAudited}
        {" · "}
        {data.last_verified}
      </GenMeta>
      <GenTitle>{data.branch_label}</GenTitle>
      <GenBody>
        {data.total_estimated_time.replace(/\.$/, "")}. {data.estimated_cost.replace(/\.$/, "")}.
      </GenBody>

      <div className="mt-5 flex flex-wrap gap-4 text-base">
        <a
          href={buildWhatsAppChecklistUrl(
            data.service_title,
            data.branch_label,
            data.steps
          )}
          target="_blank"
          rel="noreferrer"
          className={`rounded-xl ${tone.accent} px-4 py-2.5 font-semibold`}
        >
          {t.cards.shareChecklist}
        </a>
        <p className={tone.mute}>
          {t.cards.bagReady}: {doneCount} / {allDocKeys.length}
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {data.steps.map((step) => {
          const open = openStep === step.step_number;
          return (
            <div key={step.step_number} className={`rounded-xl border ${tone.line} bg-[#fffdf7]`}>
              <button
                type="button"
                onClick={() => setOpenStep(open ? -1 : step.step_number)}
                className="flex w-full items-start gap-4 px-4 py-4 text-left sm:px-5"
              >
                <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${tone.accent} text-sm font-semibold`}>
                  {step.step_number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-lg font-semibold leading-snug ${tone.ink}`}>
                    {step.title}
                  </span>
                  <span className={`mt-1 block text-sm ${tone.mute}`}>{step.department}</span>
                </span>
              </button>

              {open ? (
                <div className="space-y-5 border-t border-[#dccfb2] px-4 pb-5 pt-5 sm:px-5">
                  {step.maps_query ? (
                    <PlacePicture query={step.maps_query} label={step.location} />
                  ) : null}
                  <p className={`text-base leading-8 ${tone.ink}`}>{step.instructions}</p>
                  <p className={`text-base leading-8 ${tone.mute}`}>
                    {step.working_hours}. {t.cards.fee}: {step.fee_lkr}.
                    {step.appointment_required ? ` ${t.cards.appointmentNeeded}` : ""}
                  </p>

                  <SoftDetails summary={t.cards.documentsForStep} open>
                    <div className="space-y-2">
                      {step.required_documents.map((doc) => {
                        const key = `${step.step_number}:${doc}`;
                        const checked = !!checkedDocs[key];
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => toggleDoc(key)}
                            className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-base ${
                              checked ? `${tone.okInk} line-through` : tone.ink
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="h-5 w-5 shrink-0" />
                            ) : (
                              <Square className="h-5 w-5 shrink-0" />
                            )}
                            <span>{doc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </SoftDetails>

                  {step.appointment_url ? (
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={step.appointment_url}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-2 rounded-xl ${tone.accent} px-4 py-2.5 text-sm font-semibold`}
                      >
                        {t.cards.openPortal}
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      {step.appointment_required ? (
                        <button
                          type="button"
                          onClick={() =>
                            downloadCalendarReminder(step, data.service_title)
                          }
                          className={`rounded-xl border ${tone.line} bg-white px-4 py-2.5 text-sm font-semibold ${tone.ink}`}
                        >
                          {t.cards.addCalendar}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </GenShell>
  );
}
