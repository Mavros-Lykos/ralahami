"use client";

import React from "react";
import dynamic from "next/dynamic";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { Map } from "lucide-react";

const OfficeRouteMapInner = dynamic(() => import("./OfficeRouteMapInner"), {
  ssr: false,
  loading: () => (
    <div className="h-56 w-full rounded-xl bg-[#F3ECE0] animate-pulse flex items-center justify-center text-xs text-[#57534E]">
      Loading OpenStreetMap route...
    </div>
  ),
});

type OfficeRouteMapData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "office_route_map" }
>;

export function OfficeRouteMapCard({ data }: { data: OfficeRouteMapData }) {
  return (
    <div className="rounded-2xl border border-[#D6CFC0] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-[#0F3D3E]">
          <Map className="w-4 h-4" />
          <h4 className="text-sm font-bold">
            OpenStreetMap Office Route (Zero Tracking)
          </h4>
        </div>
        <span className="text-[11px] font-semibold text-[#9A3412]">
          {data.route_warning}
        </span>
      </div>

      <OfficeRouteMapInner stops={data.stops} />

      <div className="mt-2.5 flex flex-wrap gap-2">
        {data.stops.map((s) => (
          <span
            key={s.step_number}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBF7F0] border border-[#E5DEC9] px-2.5 py-1 text-[11px] text-[#1C1917]"
          >
            <strong className="text-[#0F3D3E]">Stop {s.step_number}:</strong>
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

