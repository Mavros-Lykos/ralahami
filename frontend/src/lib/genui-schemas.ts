import { z } from "zod";

export const LanguageSchema = z.enum(["en", "si", "ta"]);
export type LanguageCode = z.infer<typeof LanguageSchema>;

export const RalahamiStateSchema = z.enum([
  "idle",
  "listening",
  "thinking",
  "reading_doc",
  "alert",
  "ready",
]);
export type RalahamiState = z.infer<typeof RalahamiStateSchema>;

export const HealthStatusSchema = z.enum([
  "online",
  "degraded",
  "broken",
  "carrier_locked",
  "unverified",
  "rejected",
]);

export const OfficialContactSchema = z.object({
  label: z.string(),
  url: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  carrier_note: z.string().nullable().optional(),
  status: HealthStatusSchema.default("online"),
  last_checked: z.string().nullable().optional(),
  citizen_reports_count: z.number().default(0),
});

export const TrapWarningSchema = z.object({
  id: z.string(),
  severity: z.string().default("high"),
  title: z.string(),
  description: z.string(),
  workaround: z.string(),
  verified_citizens: z.number().default(0),
  department: z.string(),
});

export const ProcessStepSchema = z.object({
  step_number: z.number(),
  title: z.string(),
  department: z.string(),
  location: z.string(),
  maps_query: z.string(),
  estimated_time: z.string(),
  fee_lkr: z.string(),
  required_documents: z.array(z.string()),
  instructions: z.string(),
  appointment_required: z.boolean().default(false),
  appointment_url: z.string().nullable().optional(),
  working_hours: z.string().default("Mon–Fri, 8:30 AM – 4:15 PM"),
  trap_ids: z.array(z.string()).default([]),
});

export const DecisionTriageSchema = z.object({
  widget_type: z.literal("decision_triage"),
  service_id: z.string(),
  question: z.string(),
  context_note: z.string(),
  options: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      sublabel: z.string().nullable().optional(),
      prompt_reply: z.string(),
      badge: z.string().nullable().optional(),
    })
  ),
});

export const EvidenceLevelSchema = z.enum([
  "audited",
  "search_grounded",
  "citizen_reported",
  "unknown",
]);

export const JourneyPlannerSchema = z.object({
  widget_type: z.literal("journey_planner"),
  service_id: z.string(),
  service_title: z.string(),
  branch_label: z.string(),
  total_estimated_time: z.string(),
  estimated_cost: z.string(),
  steps: z.array(ProcessStepSchema),
  last_verified: z.string(),
  branch_id: z.string().optional(),
  evidence: EvidenceLevelSchema.default("audited"),
  evidence_note: z.string().default(""),
});

export const TrapAlertSchema = z.object({
  widget_type: z.literal("trap_alert"),
  service_id: z.string(),
  traps: z.array(TrapWarningSchema),
  evidence: EvidenceLevelSchema.default("audited"),
  evidence_note: z.string().default(""),
});

export const SourceInconsistencySchema = z.object({
  widget_type: z.literal("source_inconsistency"),
  service_id: z.string(),
  topic: z.string(),
  headline: z.string().default("Official sources disagree on this point"),
  claims: z.array(
    z.object({
      source_label: z.string(),
      url: z.string().nullable().optional(),
      statement: z.string(),
      according_to: z.string(),
    })
  ),
  suggestions: z.array(z.string()),
  evidence: EvidenceLevelSchema.default("audited"),
  evidence_note: z.string().default(""),
});

export const OfficialLinksSchema = z.object({
  widget_type: z.literal("official_links"),
  service_id: z.string(),
  department: z.string(),
  contacts: z.array(OfficialContactSchema),
  evidence: EvidenceLevelSchema.default("audited"),
  evidence_note: z.string().default(""),
});

export const ReceiptDiagnosisSchema = z.object({
  widget_type: z.literal("receipt_diagnosis"),
  document_type: z.string(),
  issuing_department: z.string(),
  reference_number: z.string().nullable().optional(),
  detected_stage: z.string(),
  next_critical_action: z.string(),
  missing_warnings: z.array(z.string()),
  privacy_mode: z.enum(["ephemeral_not_stored", "session_only"]).default("ephemeral_not_stored"),
});

export const ReadinessPassSchema = z.object({
  widget_type: z.literal("readiness_pass"),
  pass_id: z.string(),
  service_title: z.string(),
  office_destination: z.string(),
  appointment_needed: z.boolean(),
  appointment_portal: z.string().nullable().optional(),
  checklist_items: z.array(z.string()),
  emergency_fallback: z.string(),
  evidence: EvidenceLevelSchema.default("audited"),
  evidence_note: z.string().default(""),
});

export const CarrierGateSchema = z.object({
  widget_type: z.literal("carrier_gate"),
  service_id: z.string(),
  headline: z.string(),
  stay_home_rule: z.string(),
  lines: z.array(
    z.object({
      label: z.string(),
      phone: z.string().nullable().optional(),
      rings_on: z.string(),
      fails_on: z.string(),
      detail: z.string(),
    })
  ),
  evidence: EvidenceLevelSchema.default("audited"),
  evidence_note: z.string().default(""),
});

export const FollowUpSuggestionsSchema = z.object({
  widget_type: z.literal("follow_up_suggestions"),
  suggestions: z.array(z.string()),
});

export const CounterPhraseSchema = z.object({
  widget_type: z.literal("counter_phrase"),
  department: z.string(),
  context_note: z.string(),
  phrases: z.array(
    z.object({
      purpose: z.string(),
      english: z.string(),
      sinhala: z.string(),
      tamil: z.string(),
    })
  ),
});

export const OfficeRouteMapSchema = z.object({
  widget_type: z.literal("office_route_map"),
  service_id: z.string(),
  route_warning: z.string(),
  stops: z.array(
    z.object({
      step_number: z.number(),
      name: z.string(),
      lat: z.number(),
      lng: z.number(),
      note: z.string(),
    })
  ),
});

export const ValidatedBannerSchema = z.object({
  widget_type: z.literal("validated_banner"),
  guidance_id: z.string(),
  service_id: z.string(),
  topic_title: z.string(),
  response_summary: z.string(),
  helpful_count: z.number(),
  needs_update_count: z.number().default(0),
  last_validated_at: z.string(),
  citizen_tips: z.array(z.string()).default([]),
});

export const TimeAndReviewsSchema = z.object({
  widget_type: z.literal("time_and_reviews"),
  service_id: z.string(),
  total_door_to_door: z.string(),
  recommended_arrival: z.string(),
  time_blocks: z.array(
    z.object({
      phase: z.string(),
      duration: z.string(),
      percent: z.number(),
      tip: z.string(),
    })
  ),
  reviews: z.array(
    z.object({
      place_name: z.string(),
      maps_reviews_url: z.string(),
      typical_wait: z.string(),
      best_time_to_go: z.string(),
      review_takeaways: z.array(z.string()),
    })
  ),
  evidence: EvidenceLevelSchema.default("audited"),
  evidence_note: z.string().default(""),
});

export const GenUIWidgetSchema = z.discriminatedUnion("widget_type", [
  DecisionTriageSchema,
  CarrierGateSchema,
  JourneyPlannerSchema,
  TrapAlertSchema,
  SourceInconsistencySchema,
  OfficialLinksSchema,
  ReceiptDiagnosisSchema,
  ReadinessPassSchema,
  FollowUpSuggestionsSchema,
  CounterPhraseSchema,
  OfficeRouteMapSchema,
  ValidatedBannerSchema,
  TimeAndReviewsSchema,
]);

export type GenUIWidget = z.infer<typeof GenUIWidgetSchema>;
export type ReadinessPass = z.infer<typeof ReadinessPassSchema>;
export type OfficialContact = z.infer<typeof OfficialContactSchema>;

