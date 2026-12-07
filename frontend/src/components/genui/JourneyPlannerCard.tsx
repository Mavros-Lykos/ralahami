"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import {
  Banknote,
  CalendarPlus,
  CheckSquare,
  Clock,
  ExternalLink,
  MapPin,
  Share2,
  Square,
} from "lucide-react";
import {
  buildWhatsAppChecklistUrl,
  downloadCalendarReminder,
} from "@/lib/exports";
import { EvidenceStamp } from "./EvidenceStamp";

type JourneyPlannerData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "journey_planner" }
>;

export function JourneyPlannerCard({ data }: { data: JourneyPlannerData }) {
  const storageKey = `ralahami_bag_${data.service_id}`;
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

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
  const pct = allDocKeys.length
    ? Math.round((doneCount / allDocKeys.length) * 100)
    : 0;

  return (
    <div className="rounded-2xl border border-[#D6CFC0] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EFE7D6] pb-3">
        <div>
          <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F3D3E]">
            {data.evidence === "audited"
              ? "Hand-audited journey"
              : data.evidence === "search_grounded"
                ? "Search-grounded draft"
                : data.evidence === "citizen_reported"
                  ? "Citizen-reported journey"
                  : "Not audited"}
            {" · "}
            {data.last_verified}
          </span>
          <h4 className="text-base font-bold text-[#1C1917]">
            {data.branch_label}
          </h4>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF7F0] border border-[#E5DEC9] px-2.5 py-1 font-medium text-[#44403C]">
            <Clock className="w-3.5 h-3.5 text-[#D97706]" />
            {data.total_estimated_time}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF7F0] border border-[#E5DEC9] px-2.5 py-1 font-medium text-[#44403C]">
            <Banknote className="w-3.5 h-3.5 text-[#15803D]" />
            {data.estimated_cost}
          </span>
          <a
            href={buildWhatsAppChecklistUrl(
              data.service_title,
              data.branch_label,
              data.steps
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-2.5 py-1 font-semibold text-white hover:bg-[#166534]"
          >
            <Share2 className="w-3 h-3" />
            Share Checklist
          </a>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-[#FBF7F0] p-3 border border-[#E5DEC9]">
        <div className="flex items-center justify-between text-xs font-semibold text-[#1C1917]">
          <span>🎒 Bag-Packing Progress</span>
          <span className="text-[#0F3D3E]">
            {doneCount} / {allDocKeys.length} items ready ({pct}%)
          </span>
        </div>
        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E5DEC9]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
            className="h-full rounded-full bg-gradient-to-r from-[#0F3D3E] to-[#15803D]"
          />
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {data.steps.map((step) => (
          <div
            key={step.step_number}
            className="relative rounded-xl border border-[#EFE7D6] bg-[#FCFBF8] p-3.5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F3D3E] text-xs font-bold text-white">
                  {step.step_number}
                </span>
                <div>
                  <h5 className="text-sm font-bold text-[#1C1917]">
                    {step.title}
                  </h5>
                  <p className="text-xs text-[#57534E]">{step.department}</p>
                </div>
              </div>
              {step.appointment_required && (
                <span className="rounded-full bg-[#C2410C]/10 border border-[#C2410C]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#9A3412]">
                  Appointment Mandatory
                </span>
              )}
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-[#292524]">
              {step.instructions}
            </p>

            <div className="mt-2.5 grid gap-1.5 text-xs text-[#44403C] sm:grid-cols-2">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#0F3D3E]" />
                <span>
                  {step.location}{" "}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      step.maps_query
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#0F3D3E] underline"
                  >
                    Map ↗
                  </a>
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#D97706]" />
                <span>
                  {step.working_hours} · Fee: {step.fee_lkr}
                </span>
              </div>
            </div>

            <div className="mt-3 border-t border-[#EFE7D6] pt-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                Documents for Step {step.step_number} (Tick as you pack):
              </p>
              <div className="mt-1.5 space-y-1.5">
                {step.required_documents.map((doc) => {
                  const key = `${step.step_number}:${doc}`;
                  const checked = !!checkedDocs[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleDoc(key)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-xs transition cursor-pointer ${
                        checked
                          ? "bg-[#F0FDF4] text-[#14532D] line-through"
                          : "hover:bg-[#F3ECE0] text-[#1C1917]"
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 shrink-0 text-[#15803D]" />
                      ) : (
                        <Square className="w-4 h-4 shrink-0 text-[#78716C]" />
                      )}
                      <span>{doc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {step.appointment_url && (
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={step.appointment_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D3E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B2D2E]"
                >
                  Open Official Portal
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {step.appointment_required && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadCalendarReminder(step, data.service_title)
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F3D3E]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F3D3E] hover:bg-[#F3ECE0] cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    Add Calendar Reminder (.ics)
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

