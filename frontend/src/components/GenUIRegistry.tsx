"use client";

import React from "react";
import { GenUIWidgetSchema, LanguageCode } from "@/lib/genui-schemas";
import { GenUIErrorBoundary } from "./genui/GenUIErrorBoundary";
import { DecisionTriageCard } from "./genui/DecisionTriageCard";
import { TrapAlertCard } from "./genui/TrapAlertCard";
import {
  SourceInconsistencyCard,
  SourceInconsistencySection,
  type SourceInconsistencyData,
} from "./genui/SourceInconsistencyCard";
import { JourneyPlannerCard } from "./genui/JourneyPlannerCard";
import { OfficialLinksCard } from "./genui/OfficialLinksCard";
import { ReceiptDiagnosisCard } from "./genui/ReceiptDiagnosisCard";
import { ReadinessPassCard } from "./genui/ReadinessPassCard";
import { CounterPhraseCard } from "./genui/CounterPhraseCard";
import { OfficeRouteMapCard } from "./genui/OfficeRouteMapCard";
import { ValidatedBannerCard } from "./genui/ValidatedBannerCard";
import { TimeAndReviewsCard } from "./genui/TimeAndReviewsCard";
import { CarrierGateCard } from "./genui/CarrierGateCard";
import { DayOfJourneyCard } from "./genui/DayOfJourneyCard";
import { SoftDetails, tone } from "./genui/GenShell";
import { useI18n } from "@/lib/i18n";
import type { ReadinessPass } from "@/lib/genui-schemas";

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
    case "source_inconsistency":
      return <SourceInconsistencyCard data={widget} />;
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
      return <FollowUps suggestions={widget.suggestions} onQuickPrompt={onQuickPrompt} />;
    default:
      return null;
  }
}

function FollowUps({
  suggestions,
  onQuickPrompt,
}: {
  suggestions: string[];
  onQuickPrompt: (prompt: string) => void;
}) {
  const { setLanguage } = useI18n();
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-3 pt-1">
      {suggestions.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => {
            if (s === "I need this in Sinhala") {
              setLanguage("si");
              return;
            }
            if (s === "I need this in Tamil") {
              setLanguage("ta");
              return;
            }
            onQuickPrompt(s);
          }}
          className={`text-base underline underline-offset-4 ${tone.ink}`}
        >
          {s}
        </button>
      ))}
    </div>
  );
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
  const { t } = useI18n();
  const parsed = widgets
    .map((raw) => GenUIWidgetSchema.safeParse(raw))
    .filter((result) => result.success)
    .map((result) => result.data);

  const inconsistencies = parsed.filter(
    (w): w is SourceInconsistencyData => w.widget_type === "source_inconsistency"
  );
  const rest = parsed.filter((w) => w.widget_type !== "source_inconsistency");
  const journey = rest.find((w) => w.widget_type === "journey_planner");
  const pass = rest.find((w): w is ReadinessPass => w.widget_type === "readiness_pass");
  const phrases = rest.filter((w) => w.widget_type === "counter_phrase");
  const primary = rest.filter((w) => PRIMARY.has(w.widget_type));
  const secondary = rest.filter(
    (w) =>
      !PRIMARY.has(w.widget_type) &&
      w.widget_type !== "readiness_pass" &&
      w.widget_type !== "counter_phrase"
  );

  return (
    <div className="genui-stack min-w-0 w-full max-w-full space-y-6 sm:space-y-8">
      {primary.map((widget, index) => (
        <GenUIErrorBoundary key={`${widget.widget_type}-${index}`}>
          {renderWidget(widget, language, onQuickPrompt)}
        </GenUIErrorBoundary>
      ))}
      {journey || pass ? (
        <GenUIErrorBoundary>
          <DayOfJourneyCard
            journey={journey && journey.widget_type === "journey_planner" ? journey : undefined}
            pass={pass}
          />
        </GenUIErrorBoundary>
      ) : pass ? (
        <GenUIErrorBoundary>
          <ReadinessPassCard data={pass} />
        </GenUIErrorBoundary>
      ) : null}
      {phrases.map((widget, index) => (
        <GenUIErrorBoundary key={`counter-${index}`}>
          {renderWidget(widget, language, onQuickPrompt)}
        </GenUIErrorBoundary>
      ))}
      {secondary.length > 0 ? (
        <SoftDetails summary={t.cards.moreDetails}>
          <div className="space-y-8">
            {secondary.map((widget, index) => (
              <GenUIErrorBoundary key={`${widget.widget_type}-sec-${index}`}>
                {renderWidget(widget, language, onQuickPrompt)}
              </GenUIErrorBoundary>
            ))}
          </div>
        </SoftDetails>
      ) : null}
      {inconsistencies.length > 0 ? (
        <GenUIErrorBoundary>
          <SourceInconsistencySection items={inconsistencies} />
        </GenUIErrorBoundary>
      ) : null}
    </div>
  );
}
