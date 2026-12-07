"use client";

import React from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { PhoneOff } from "lucide-react";
import { EvidenceStamp } from "./EvidenceStamp";

type CarrierGateData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "carrier_gate" }
>;

export function CarrierGateCard({ data }: { data: CarrierGateData }) {
  return (
    <div className="rounded-2xl border-2 border-[#0F3D3E] bg-[#FBF7F0] p-4">
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <div className="flex items-center gap-2 text-[#0F3D3E]">
        <PhoneOff className="w-4 h-4 shrink-0" />
        <p className="text-[11px] font-bold uppercase tracking-wide">Before you pay the bus fare</p>
      </div>
      <h4 className="mt-1 text-base font-extrabold text-[#1C1917]">{data.headline}</h4>
      <p className="mt-2 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] p-3 text-sm font-semibold leading-relaxed text-[#9A3412]">
        {data.stay_home_rule}
      </p>
      <div className="mt-3 space-y-2">
        {data.lines.map((line) => (
          <div key={line.label} className="rounded-xl border border-[#E5DEC9] bg-white p-3">
            <p className="text-sm font-bold text-[#1C1917]">{line.label}</p>
            {line.phone ? (
              <p className="mt-0.5 font-mono text-xs text-[#44403C]">{line.phone}</p>
            ) : null}
            <p className="mt-1 text-xs text-[#14532D]">
              <span className="font-bold">Rings on: </span>
              {line.rings_on}
            </p>
            <p className="text-xs text-[#9A3412]">
              <span className="font-bold">Fails on: </span>
              {line.fails_on}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#44403C]">{line.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
