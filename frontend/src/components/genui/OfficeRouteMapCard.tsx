"use client";

import React from "react";
import dynamic from "next/dynamic";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { GenBody, GenShell, GenTitle, PlacePicture, tone } from "./GenShell";

const OfficeRouteMapInner = dynamic(() => import("./OfficeRouteMapInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 w-full items-center justify-center rounded-xl bg-[#e8f0eb] text-base text-[#3d5c50]">
      Loading map…
    </div>
  ),
});

type OfficeRouteMapData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "office_route_map" }
>;

export function OfficeRouteMapCard({ data }: { data: OfficeRouteMapData }) {
  const first = data.stops[0];

  return (
    <GenShell>
      <GenTitle>Office route</GenTitle>
      <GenBody>{data.route_warning}</GenBody>
      {first?.name ? <PlacePicture query={first.name} label={first.name} /> : null}
      <div className="mt-5">
        <OfficeRouteMapInner stops={data.stops} />
      </div>
      <ol className={`mt-5 space-y-3 text-base leading-8 ${tone.ink}`}>
        {data.stops.map((s) => (
          <li key={s.step_number}>
            {s.step_number}. {s.name}
          </li>
        ))}
      </ol>
    </GenShell>
  );
}
