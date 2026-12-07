"use client";

import React from "react";
import { motion } from "framer-motion";
import { GenUIWidgetSchema, LanguageCode } from "@/lib/genui-schemas";
import { Sparkles } from "lucide-react";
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

interface GenUIRendererProps {
  rawWidget: unknown;
  language: LanguageCode;
  onQuickPrompt: (prompt: string) => void;
  index?: number;
}

export function GenUIRenderer({
  rawWidget,
  language,
  onQuickPrompt,
  index = 0,
}: GenUIRendererProps) {
  const parsed = GenUIWidgetSchema.safeParse(rawWidget);
  if (!parsed.success) {
    return null;
  }

  const widget = parsed.data;

  return (
    <GenUIErrorBoundary>
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 340,
          damping: 28,
          delay: Math.min(index * 0.05, 0.25),
        }}
      >
        {widget.widget_type === "decision_triage" && (
          <DecisionTriageCard data={widget} onSelect={onQuickPrompt} />
        )}
        {widget.widget_type === "carrier_gate" && <CarrierGateCard data={widget} />}
        {widget.widget_type === "trap_alert" && <TrapAlertCard data={widget} />}
        {widget.widget_type === "journey_planner" && (
          <JourneyPlannerCard data={widget} />
        )}
        {widget.widget_type === "official_links" && (
          <OfficialLinksCard data={widget} language={language} />
        )}
        {widget.widget_type === "receipt_diagnosis" && (
          <ReceiptDiagnosisCard data={widget} />
        )}
        {widget.widget_type === "readiness_pass" && (
          <ReadinessPassCard data={widget} />
        )}
        {widget.widget_type === "counter_phrase" && (
          <CounterPhraseCard data={widget} />
        )}
        {widget.widget_type === "office_route_map" && (
          <OfficeRouteMapCard data={widget} />
        )}
        {widget.widget_type === "validated_banner" && (
          <ValidatedBannerCard data={widget} />
        )}
        {widget.widget_type === "time_and_reviews" && (
          <TimeAndReviewsCard data={widget} />
        )}
        {widget.widget_type === "follow_up_suggestions" && (
          <div className="flex flex-wrap gap-2 pt-1">
            {widget.suggestions.map((s) => (
              <motion.button
                key={s}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onQuickPrompt(s)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D3E]/25 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F3D3E] shadow-2xs transition-colors hover:bg-[#0F3D3E] hover:text-white cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                {s}
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>
    </GenUIErrorBoundary>
  );
}
