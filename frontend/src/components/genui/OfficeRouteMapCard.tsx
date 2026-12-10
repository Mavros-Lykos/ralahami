"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenShell, GenTitle, PlacePicture, tone } from "./GenShell";

function MapLoading() {
  const { t } = useI18n();
  return (
    <div className="flex h-56 w-full items-center justify-center rounded-xl bg-[#e8f0eb] text-base text-[#3d5a50]">
      {t.cards.loadingMap}
    </div>
  );
}

const OfficeRouteMapInner = dynamic(() => import("./OfficeRouteMapInner"), {
  ssr: false,
  loading: () => <MapLoading />,
});

type OfficeRouteMapData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "office_route_map" }
>;

export function OfficeRouteMapCard({ data }: { data: OfficeRouteMapData }) {
  const { t } = useI18n();
  const first = data.stops[0];
  const [mapOpen, setMapOpen] = useState(false);

  return (
    <GenShell>
      <GenTitle>{t.cards.officeRoute}</GenTitle>
      <GenBody>{data.route_warning}</GenBody>
      <ol className={`mt-5 space-y-3 text-base leading-8 ${tone.ink}`}>
        {data.stops.map((s) => (
          <li key={s.step_number}>
            {s.step_number}. {s.name}
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => setMapOpen((value) => !value)}
        className={`mt-5 flex min-h-[2.75rem] w-full items-center justify-between rounded-xl border border-[#dccfb2] bg-[#f1ecdf] px-4 py-3 text-left text-base font-semibold ${tone.ink}`}
        aria-expanded={mapOpen}
      >
        {mapOpen ? t.cards.hideMap : t.cards.showMap}
      </button>
      {mapOpen ? (
        <div className="mt-5">
          <OfficeRouteMapInner stops={data.stops} />
        </div>
      ) : null}
      {first?.name ? <PlacePicture query={first.name} label={first.name} /> : null}
    </GenShell>
  );
}
