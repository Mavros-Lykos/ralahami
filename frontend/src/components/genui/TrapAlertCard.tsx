"use client";

import React from "react";
import { motion } from "framer-motion";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { AlertTriangle } from "lucide-react";
import { EvidenceStamp } from "./EvidenceStamp";

type TrapAlertData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "trap_alert" }
>;

export function TrapAlertCard({ data }: { data: TrapAlertData }) {
  return (
    <div className="rounded-2xl border-2 border-[#C2410C]/45 bg-[#FFF7ED] p-4 shadow-sm">
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <div className="flex items-center gap-2 text-[#9A3412]">
        <motion.span
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ repeat: 2, duration: 0.9 }}
        >
          <AlertTriangle className="w-5 h-5 shrink-0 text-[#C2410C]" />
        </motion.span>
        <h4 className="text-sm font-extrabold uppercase tracking-wide">
          Ralahami Trap Alert · Read Before Travelling!
        </h4>
      </div>
      <div className="mt-3 space-y-2.5">
        {data.traps.map((trap) => (
          <div
            key={trap.id}
            className="rounded-xl border border-[#FDBA74] bg-white/90 p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#9A3412]">{trap.title}</span>
              <span className="rounded-full bg-[#C2410C]/10 px-2 py-0.5 text-[11px] font-semibold text-[#9A3412]">
                {data.evidence === "citizen_reported" && trap.verified_citizens > 0
                  ? `${trap.verified_citizens} live citizen reports`
                  : data.evidence === "audited"
                    ? "In the audited file"
                    : data.evidence === "search_grounded"
                      ? "Not a citizen report"
                      : "Do not travel on this"}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#44403C]">{trap.description}</p>
            <div className="mt-2 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-1.5 text-xs text-[#14532D]">
              <span className="font-bold">Ralahami’s Shortcut: </span>
              {trap.workaround}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

