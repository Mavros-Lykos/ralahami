"use client";

import React from "react";
import { GenUIWidgetSchema } from "@/lib/genui-schemas";
import { EvidenceStamp } from "./EvidenceStamp";
import { useI18n } from "@/lib/i18n";
import { GenBody, GenMeta, GenShell, GenTitle, PlacePicture, SoftDetails, tone } from "./GenShell";

type TimeAndReviewsData = Extract<
  ReturnType<typeof GenUIWidgetSchema.parse>,
  { widget_type: "time_and_reviews" }
>;

export function TimeAndReviewsCard({ data }: { data: TimeAndReviewsData }) {
  const { t } = useI18n();
  return (
    <GenShell>
      <EvidenceStamp evidence={data.evidence} note={data.evidence_note} />
      <GenTitle>
        {t.cards.doorToDoor}: {data.total_door_to_door}
      </GenTitle>
      <GenBody>
        {t.cards.bestArrival}: {data.recommended_arrival}
      </GenBody>

      <ol className="mt-6 space-y-4">
        {data.time_blocks.map((block, idx) => (
          <li key={idx} className="space-y-1">
            <p className={`text-base font-semibold ${tone.ink}`}>
              {idx + 1}. {block.phase}
            </p>
            <GenMeta>
              {block.duration}. {block.tip}
            </GenMeta>
          </li>
        ))}
      </ol>

      {data.reviews.length > 0 ? (
        <SoftDetails summary={t.cards.whatPeopleSay}>
          {data.reviews.map((rev, idx) => (
            <div key={idx} className="space-y-3">
              <p className={`text-lg font-semibold ${tone.ink}`}>{rev.place_name}</p>
              <PlacePicture query={rev.place_name} label={rev.place_name} />
              <GenMeta>
                {t.cards.typicalWait} {rev.typical_wait}. {t.cards.bestWindow} {rev.best_time_to_go}.
              </GenMeta>
              <ul className={`space-y-2 text-base leading-8 ${tone.mute}`}>
                {rev.review_takeaways.map((note, nIdx) => (
                  <li key={nIdx}>{note}</li>
                ))}
              </ul>
              <a
                href={rev.maps_reviews_url}
                target="_blank"
                rel="noreferrer"
                className={`inline-block text-base font-semibold underline underline-offset-4 ${tone.ink}`}
              >
                {t.cards.openReviews}
              </a>
            </div>
          ))}
        </SoftDetails>
      ) : null}
    </GenShell>
  );
}
