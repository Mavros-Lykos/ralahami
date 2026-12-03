"use client";

import React from "react";
import { ReadinessPass } from "@/lib/genui-schemas";

interface OfflinePassesDrawerProps {
  open: boolean;
  passes: ReadinessPass[];
  onClose: () => void;
  onWipeDeviceData: () => void;
}

export function OfflinePassesDrawer({
  open,
  passes,
  onClose,
  onWipeDeviceData,
}: OfflinePassesDrawerProps) {
  if (!open) return null;

  return (
    <section className="rounded-2xl border border-[#15803D]/30 bg-[#F0FDF4] p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#14532D]">
          Saved Offline Pre-Visit Passes (Device Only · Works Without Signal)
        </h3>
        <div className="flex items-center gap-3">
          {passes.length > 0 && (
            <button
              onClick={onWipeDeviceData}
              className="text-xs font-semibold text-[#C2410C] underline cursor-pointer"
            >
              Wipe Device Data
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-semibold text-[#15803D] underline cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
      {passes.length === 0 ? (
        <p className="mt-2 text-xs text-[#166534]">
          Ask Ralahami about any service and click “Save Offline Pass” on your journey card.
        </p>
      ) : (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {passes.map((p) => (
            <div
              key={p.pass_id}
              className="rounded-xl border border-[#BBF7D0] bg-white p-3 text-xs"
            >
              <p className="font-bold text-[#1C1917]">{p.service_title}</p>
              <p className="text-[#57534E] mt-0.5">{p.office_destination}</p>
              <p className="mt-1 font-semibold text-[#15803D]">
                {p.checklist_items.length} required items cached
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

