"use client";

import React from "react";
import { ReadinessPass } from "@/lib/genui-schemas";
import { useI18n } from "@/lib/i18n";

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
  const { t } = useI18n();
  if (!open) return null;

  return (
    <section className="rounded-2xl border border-[#15803D]/30 bg-[#F0FDF4] p-4 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <h3 className="min-w-0 text-sm font-bold leading-snug text-[#14532D]">
          {t.cards.savedPasses}
          <span className="mt-0.5 block text-xs font-semibold text-[#166534]">
            {t.cards.savedPassesHint}
          </span>
        </h3>
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:gap-3">
          {passes.length > 0 && (
            <button
              onClick={onWipeDeviceData}
              className="text-xs font-semibold text-[#b4530a] underline cursor-pointer"
            >
              {t.cards.wipeDevice}
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-semibold text-[#15803D] underline cursor-pointer"
          >
            {t.cards.close}
          </button>
        </div>
      </div>
      {passes.length === 0 ? (
        <p className="mt-2 text-xs text-[#166534]">{t.cards.noPassesYet}</p>
      ) : (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {passes.map((p) => (
            <div
              key={p.pass_id}
              className="rounded-xl border border-[#BBF7D0] bg-white p-3 text-xs"
            >
              <p className="font-bold text-[#132c26]">{p.service_title}</p>
              <p className="text-[#3d5a50] mt-0.5">{p.office_destination}</p>
              <p className="mt-1 font-semibold text-[#15803D]">
                {p.checklist_items.length} {t.cards.itemsCached}
              </p>
              {p.checklist_items.length > 0 ? (
                <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[#3d5a50]">
                  {p.checklist_items.slice(0, 6).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
