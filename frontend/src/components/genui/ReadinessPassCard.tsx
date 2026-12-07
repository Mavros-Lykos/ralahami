"use client";

import React, { useState } from "react";
import { ReadinessPass } from "@/lib/genui-schemas";
import { Download, ShieldCheck } from "lucide-react";
import { EvidenceStamp } from "./EvidenceStamp";

export function ReadinessPassCard({ data }: { data: ReadinessPass }) {
  const [savedOffline, setSavedOffline] = useState(false);

  const savePassOffline = () => {
    try {
      const existing = JSON.parse(
        localStorage.getItem("ralahami_saved_passes") || "[]"
      );
      const filtered = existing.filter(
        (p: ReadinessPass) => p.pass_id !== data.pass_id
      );
      localStorage.setItem(
        "ralahami_saved_passes",
        JSON.stringify([data, ...filtered].slice(0, 10))
      );
      setSavedOffline(true);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-2xl border-2 border-dashed border-[#0F3D3E]/40 bg-[#FBF7F0] p-4 shadow-sm">
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#15803D]" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F3D3E]">
              Ralahami Pre-Visit Pass · {data.pass_id}
            </p>
            <h4 className="text-sm font-bold text-[#1C1917]">
              {data.service_title}
            </h4>
          </div>
        </div>

        <button
          onClick={savePassOffline}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          {savedOffline ? "Saved Offline ✓" : "Save Offline Pass"}
        </button>
      </div>

      <p className="mt-2 text-xs text-[#44403C]">
        <strong>Destination:</strong> {data.office_destination}
      </p>
      <p className="mt-1 text-xs text-[#9A3412]">
        <strong>Backup Rule:</strong> {data.emergency_fallback}
      </p>
    </div>
  );
}

