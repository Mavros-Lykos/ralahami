"use client";

import React from "react";
import { GenUIWidgetSchema, LanguageCode } from "@/lib/genui-schemas";
import { GenUIErrorBoundary } from "./genui/GenUIErrorBoundary";
import { DecisionTriageCard } from "./genui/DecisionTriageCard";
import { TrapAlertCard } from "./genui/TrapAlertCard";
import { JourneyPlannerCard } from "./genui/JourneyPlannerCard";
import { OfficialLinksCard } from "./genui/OfficialLinksCard";
import { ReceiptDiagnosisCard } from "./genui/ReceiptDiagnosisCard";
import { ReadinessPassCard } from "./genui/ReadinessPassCard";
import { CounterPhraseCard } from "./genui/CounterPhraseCard";
import { OfficeRouteMapCard } from "./genui/OfficeRouteMapCard";
import { ValidatedBannerCard } from "./genui/ValidatedBannerCard";
import { TimeAndReviewsCard } from "./genui/TimeAndReviewsCard";
import { CarrierGateCard } from "./genui/CarrierGateCard";
import { SoftDetails, tone } from "./genui/GenShell";

interface GenUIRendererProps {
  rawWidget: unknown;
  language: LanguageCode;
  onQuickPrompt: (prompt: string) => void;
  index?: number;
}

const PRIMARY = new Set([
  "decision_triage",
  "trap_alert",
  "journey_planner",
  "receipt_diagnosis",
]);

function renderWidget(
  widget: ReturnType<typeof GenUIWidgetSchema.parse>,
  language: LanguageCode,
  onQuickPrompt: (prompt: string) => void
) {
  switch (widget.widget_type) {
    case "decision_triage":
      return <DecisionTriageCard data={widget} onSelect={onQuickPrompt} />;
    case "carrier_gate":
      return <CarrierGateCard data={widget} />;
    case "trap_alert":
      return <TrapAlertCard data={widget} />;
    case "journey_planner":
      return <JourneyPlannerCard data={widget} />;
    case "official_links":
      return <OfficialLinksCard data={widget} language={language} />;
    case "receipt_diagnosis":
      return <ReceiptDiagnosisCard data={widget} />;
    case "readiness_pass":
      return <ReadinessPassCard data={widget} />;
    case "counter_phrase":
      return <CounterPhraseCard data={widget} />;
    case "office_route_map":
      return <OfficeRouteMapCard data={widget} />;
    case "validated_banner":
      return <ValidatedBannerCard data={widget} />;
    case "time_and_reviews":
      return <TimeAndReviewsCard data={widget} />;
    case "follow_up_suggestions":
      return (
        <div className="flex flex-wrap gap-x-5 gap-y-3 pt-1">
          {widget.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onQuickPrompt(s)}
              className={`text-base underline underline-offset-4 ${tone.ink}`}
            >
              {s}
            </button>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export function GenUIRenderer({
  rawWidget,
  language,
  onQuickPrompt,
}: GenUIRendererProps) {
  const parsed = GenUIWidgetSchema.safeParse(rawWidget);
  if (!parsed.success) {
    return (
      <p className={`rounded-xl border ${tone.line} bg-white px-4 py-3 text-base ${tone.mute}`}>
        A card was held back because it did not match the checked format.
      </p>
    );
  }

  return (
    <GenUIErrorBoundary>
      {renderWidget(parsed.data, language, onQuickPrompt)}
    </GenUIErrorBoundary>
  );
}

export function GenUIStack({
  widgets,
  language,
  onQuickPrompt,
}: {
  widgets: unknown[];
  language: LanguageCode;
  onQuickPrompt: (prompt: string) => void;
}) {
  const parsed = widgets
    .map((raw) => GenUIWidgetSchema.safeParse(raw))
    .filter((result) => result.success)
    .map((result) => result.data);

  const primary = parsed.filter((w) => PRIMARY.has(w.widget_type));
  const secondary = parsed.filter((w) => !PRIMARY.has(w.widget_type));

  return (
    <div className="space-y-8">
      {primary.map((widget, index) => (
        <GenUIErrorBoundary key={`${widget.widget_type}-${index}`}>
          {renderWidget(widget, language, onQuickPrompt)}
        </GenUIErrorBoundary>
      ))}
      {secondary.length > 0 ? (
        <SoftDetails summary="Map, links, timing, and what to say">
          <div className="space-y-8">
            {secondary.map((widget, index) => (
              <GenUIErrorBoundary key={`${widget.widget_type}-sec-${index}`}>
                {renderWidget(widget, language, onQuickPrompt)}
              </GenUIErrorBoundary>
            ))}
          </div>
        </SoftDetails>
      ) : null}
    </div>
  );
}
