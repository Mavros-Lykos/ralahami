"use client";

import React from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { Lock } from "lucide-react";

type ReceiptDiagnosisData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "receipt_diagnosis" }
>;

export function ReceiptDiagnosisCard({ data }: { data: ReceiptDiagnosisData }) {
  return (
    <div className="rounded-2xl border-2 border-[#0F3D3E]/35 bg-[#F3FAF8] p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F3D3E]">
          📸 Document & Receipt Scan
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#0F3D3E]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F3D3E]">
          <Lock className="w-3 h-3" />
          Processed in RAM · Never Stored
        </span>
      </div>
      <h4 className="mt-2 text-base font-bold text-[#1C1917]">
        {data.document_type}
      </h4>
      <p className="text-xs text-[#57534E]">Issued by: {data.issuing_department}</p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-2.5 border border-[#D6CFC0]">
          <p className="text-[10px] font-bold uppercase text-[#78716C]">
            Where You Are Right Now
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#1C1917]">
            {data.detected_stage}
          </p>
        </div>
        <div className="rounded-xl bg-white p-2.5 border border-[#15803D]/30">
          <p className="text-[10px] font-bold uppercase text-[#15803D]">
            Immediate Next Move
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#14532D]">
            {data.next_critical_action}
          </p>
        </div>
      </div>

      {data.missing_warnings.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-[#9A3412]">
          {data.missing_warnings.map((w, i) => (
            <li key={i}>• {w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

