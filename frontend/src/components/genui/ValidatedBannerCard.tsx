"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { confirmValidatedGuide } from "@/lib/api";
import { BadgeCheck, CalendarCheck2, ChevronDown, ChevronUp, ThumbsUp } from "lucide-react";

type ValidatedBannerData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "validated_banner" }
>;

export function ValidatedBannerCard({ data }: { data: ValidatedBannerData }) {
  const [helpfulCount, setHelpfulCount] = useState(data.helpful_count);
  const [lastValidated, setLastValidated] = useState(data.last_validated_at);
  const [confirmed, setConfirmed] = useState(false);
  const [expanded, setExpanded] = useState(false);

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
    <div className="rounded-2xl border-2 border-[#15803D]/35 bg-[#F0FDF4] p-3.5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BadgeCheck className="w-5 h-5 text-[#15803D] shrink-0" />
          <div>
            <p className="text-xs font-extrabold text-[#14532D]">
              Community-Validated Guide · Confirmed by {helpfulCount} citizens
            </p>
            <p className="text-[11px] text-[#166534] inline-flex items-center gap-1">
              <CalendarCheck2 className="w-3 h-3" />
              Last valid response from: <strong>{formattedDate}</strong>
              {data.needs_update_count > 0 && (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                  {data.needs_update_count} update check(s) requested
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleConfirm}
            disabled={confirmed}
            className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#166534] disabled:opacity-70 cursor-pointer"
          >
            <ThumbsUp className="w-3 h-3" />
            {confirmed ? "Confirmed Today ✓" : "Still Working (+1)"}
          </button>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#15803D]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#14532D] cursor-pointer"
          >
            {expanded ? "Hide" : "View Validated Summary"}
            {expanded ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 rounded-xl border border-[#BBF7D0] bg-white p-3 text-xs text-[#1C1917] space-y-2">
          <p className="font-bold text-[#0F3D3E]">{data.topic_title}</p>
          <p className="leading-relaxed text-[#292524]">{data.response_summary}</p>
          {data.citizen_tips.length > 0 && (
            <div className="border-t border-[#E5DEC9] pt-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
                Recent Citizen Tips:
              </p>
              <ul className="mt-1 space-y-1 text-[#166534]">
                {data.citizen_tips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="pt-1">
            <Link
              href="/feedback"
              className="text-[11px] font-bold text-[#0F3D3E] underline"
            >
              Browse all validated guides & feedback →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
