"use client";

import React from "react";
import { motion } from "framer-motion";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";

type DecisionTriageData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "decision_triage" }
>;

export function DecisionTriageCard({
  data,
  onSelect,
}: {
  data: DecisionTriageData;
  onSelect: (prompt: string) => void;
}) {
  return (
    <div className="rounded-2xl border-2 border-[#0F3D3E]/25 bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-[#0F3D3E]">
        Quick Check · Pick Your Exact Situation
      </p>
      <h4 className="mt-1 text-base font-bold text-[#1C1917]">{data.question}</h4>
      <p className="mt-1 text-xs text-[#57534E]">{data.context_note}</p>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {data.options.map((opt) => (
          <motion.button
            key={opt.id}
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onSelect(opt.prompt_reply)}
            className="flex flex-col items-start rounded-xl border border-[#D6CFC0] bg-[#FBF7F0] p-3.5 text-left shadow-2xs transition-colors hover:border-[#0F3D3E] hover:bg-[#0F3D3E]/5 cursor-pointer"
          >
            {opt.badge && (
              <span className="mb-1.5 rounded-full bg-[#0F3D3E] px-2 py-0.5 text-[10px] font-bold text-white">
                {opt.badge}
              </span>
            )}
            <span className="text-sm font-bold text-[#1C1917]">{opt.label}</span>
            {opt.sublabel && (
              <span className="mt-1 text-xs text-[#57534E]">{opt.sublabel}</span>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

