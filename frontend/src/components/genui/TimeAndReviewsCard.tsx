"use client";

import React from "react";
import { motion } from "framer-motion";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { Clock, ExternalLink, MapPin, MessageSquareWarning, Sunrise } from "lucide-react";
import { EvidenceStamp } from "./EvidenceStamp";

type TimeAndReviewsData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "time_and_reviews" }
>;

const BAR_COLORS = [
  "bg-[#0F3D3E]",
  "bg-[#D97706]",
  "bg-[#15803D]",
  "bg-[#C2410C]",
];

export function TimeAndReviewsCard({ data }: { data: TimeAndReviewsData }) {
  const totalPct =
    data.time_blocks.reduce((sum, b) => sum + b.percent, 0) || 100;

  return (
    <div className="rounded-2xl border border-[#D6CFC0] bg-white p-4 shadow-sm space-y-4">
      {/* Header & Recommended Arrival */}
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EFE7D6] pb-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F3D3E] inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#D97706]" />
            Time Allocation & Estimated Timeline
          </span>
          <h4 className="mt-0.5 text-sm font-bold text-[#1C1917]">
            Total Door-to-Door: {data.total_door_to_door}
          </h4>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFFBEB] border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-950">
          <Sunrise className="w-3.5 h-3.5 text-[#D97706]" />
          {data.recommended_arrival}
        </span>
      </div>

      {/* Proportional Visual Time Bar */}
      {data.time_blocks.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#EFE7D6]">
            {data.time_blocks.map((block, idx) => (
              <motion.div
                key={idx}
                initial={{ width: 0 }}
                animate={{ width: `${Math.round((block.percent / totalPct) * 100)}%` }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: "easeOut" }}
                className={`${BAR_COLORS[idx % BAR_COLORS.length]} h-full`}
                title={`${block.phase}: ${block.duration}`}
              />
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {data.time_blocks.map((block, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl border border-[#EFE7D6] bg-[#FCFBF8] p-2.5 text-xs"
              >
                <span
                  className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                    BAR_COLORS[idx % BAR_COLORS.length]
                  }`}
                />
                <div className="min-w-0">
                  <p className="font-bold text-[#1C1917]">
                    {block.phase}{" "}
                    <span className="font-mono text-[#0F3D3E]">
                      · {block.duration}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#57534E]">{block.tip}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Google Reviews & Crowd Reality Check */}
      {data.reviews.length > 0 && (
        <div className="border-t border-[#EFE7D6] pt-3 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A3412] inline-flex items-center gap-1.5">
            <MessageSquareWarning className="w-3.5 h-3.5 text-[#C2410C]" />
            Google Reviews & Citizen Crowd Reality Check
          </p>

          <div className="space-y-2.5">
            {data.reviews.map((rev, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#FDBA74] bg-[#FFF7ED] p-3 text-xs space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-[#1C1917] inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C2410C]" />
                    {rev.place_name}
                  </p>
                  <a
                    href={rev.maps_reviews_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#FDBA74] px-2.5 py-1 text-[11px] font-bold text-[#0F3D3E] hover:underline"
                  >
                    Live Google Reviews
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-[#44403C]">
                    ⏱ Typical Wait: {rev.typical_wait}
                  </span>
                  <span className="rounded-md bg-[#F0FDF4] px-2 py-0.5 font-semibold text-[#14532D]">
                    ✓ Best Window: {rev.best_time_to_go}
                  </span>
                </div>

                {rev.review_takeaways.length > 0 && (
                  <ul className="space-y-1 pt-1 text-[#44403C]">
                    {rev.review_takeaways.map((note, nIdx) => (
                      <li key={nIdx}>• {note}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

