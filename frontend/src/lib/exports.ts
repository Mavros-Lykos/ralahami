"use client";

import { ProcessStepSchema } from "./genui-schemas";
import { z } from "zod";

type ProcessStep = z.infer<typeof ProcessStepSchema>;

/**
 * Generates a standard .ics calendar reminder 100% client-side (zero PII, zero server upload).
 */
export function downloadCalendarReminder(step: ProcessStep, serviceTitle: string): void {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(8, 30, 0, 0);

  const end = new Date(tomorrow.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const docs = step.required_documents.map((d) => `- ${d}`).join("\\n");
  const description = `${serviceTitle}\\n\\nBring:\\n${docs}\\n\\nPortal: ${
    step.appointment_url || "Check portal"
  }`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ralahami Civic Companion//LK//EN",
    "BEGIN:VEVENT",
    `UID:ralahami-${Date.now()}@ralahami.lk`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(tomorrow)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Ralahami Reminder: ${step.title}`,
    `LOCATION:${step.location.replace(/,/g, "\\,")}`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ralahami-step-${step.step_number}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Builds a privacy-safe WhatsApp share link containing ONLY public workflow steps (no personal PII).
 */
export function buildWhatsAppChecklistUrl(
  serviceTitle: string,
  branchLabel: string,
  steps: ProcessStep[]
): string {
  const lines: string[] = [
    `*Ralahami Civic Checklist — ${serviceTitle}*`,
    `Route: ${branchLabel}`,
    "",
  ];
  for (const s of steps) {
    lines.push(`*Step ${s.step_number}: ${s.title}*`);
    lines.push(`Office: ${s.location}`);
    lines.push(`Fee: ${s.fee_lkr}`);
    if (s.appointment_url) lines.push(`Portal: ${s.appointment_url}`);
    lines.push(`Bring: ${s.required_documents.join(", ")}`);
    lines.push("");
  }
  lines.push("Generated safely with Ralahami (No personal data included)");
  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}

