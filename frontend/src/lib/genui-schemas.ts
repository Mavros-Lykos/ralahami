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

export const JourneyPlannerSchema = z.object({
  widget_type: z.literal("journey_planner"),
  service_id: z.string(),
  service_title: z.string(),
  branch_label: z.string(),
  total_estimated_time: z.string(),
  estimated_cost: z.string(),
  steps: z.array(ProcessStepSchema),
  last_verified: z.string(),
});

export const TrapAlertSchema = z.object({
  widget_type: z.literal("trap_alert"),
  service_id: z.string(),
  traps: z.array(TrapWarningSchema),
});

export const OfficialLinksSchema = z.object({
  widget_type: z.literal("official_links"),
  service_id: z.string(),
  department: z.string(),
  contacts: z.array(OfficialContactSchema),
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
});

export const FollowUpSuggestionsSchema = z.object({
  widget_type: z.literal("follow_up_suggestions"),
  suggestions: z.array(z.string()),
});

