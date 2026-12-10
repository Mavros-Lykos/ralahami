"use client";

import { reportPipelineStep } from "@/lib/report-status";

export function ReportStatusPipeline({
  status,
  labels,
}: {
  status: string;
  labels: { open: string; review: string; fixed: string; dismissed: string };
}) {
  const current = reportPipelineStep(status);
  if (current < 0) {
    return (
      <p className="mt-3 text-sm font-medium text-[#3d5a50]" aria-label={labels.dismissed}>
        {labels.dismissed}
      </p>
    );
  }
  const steps = [labels.open, labels.review, labels.fixed];
  return (
    <ol className="mt-4 flex flex-wrap items-center gap-2" aria-label="Change note status">
      {steps.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex items-center gap-2">
            {index > 0 ? <span className="text-[#b7a98a]" aria-hidden>→</span> : null}
            <span
              aria-current={active ? "step" : undefined}
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                active
                  ? "border-[#0e4a3c] bg-[#0e4a3c] text-white"
                  : done
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D]"
                    : "border-[#dccfb2] bg-[#fffdf7] text-[#6b857a]"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
