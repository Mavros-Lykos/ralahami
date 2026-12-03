"use client";

import React, { useState } from "react";
import { LanguageCode } from "@/lib/genui-schemas";
import { saveValidatedGuide } from "@/lib/api";
import { AlertOctagon, CheckCircle2, ThumbsUp } from "lucide-react";
import { ReportResponseModal } from "./ReportResponseModal";

interface ResponseFeedbackBarProps {
  serviceId: string;
  topicTitle: string;
  responseSummary: string;
  stepsPreview: string[];
  sourceUrls: string[];
  language: LanguageCode;
}

export function ResponseFeedbackBar({
  serviceId,
  topicTitle,
  responseSummary,
  stepsPreview,
  sourceUrls,
  language,
}: ResponseFeedbackBarProps) {
  const [showTipBox, setShowTipBox] = useState(false);
  const [tipText, setTipText] = useState("");
  const [savedAsValid, setSavedAsValid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const handleSaveHelpful = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await saveValidatedGuide({
        service_id: serviceId,
        topic_title: topicTitle,
        response_summary: responseSummary,
        steps_preview: stepsPreview,
        source_urls: sourceUrls,
        citizen_tip: tipText.trim() || undefined,
      });
      setSavedAsValid(true);
      setShowTipBox(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-1 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {savedAsValid ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#15803D]/30 bg-[#F0FDF4] px-3 py-1 text-xs font-bold text-[#14532D]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
            Saved as Validated Guide (Today) — Thank you!
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setShowTipBox((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#15803D]/35 bg-[#F0FDF4] px-3 py-1 text-xs font-semibold text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer"
          >
            <ThumbsUp className="w-3.5 h-3.5 text-[#15803D]" />
            Helpful · Worked for Me
          </button>
        )}

        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C2410C]/35 bg-[#FFF7ED] px-3 py-1 text-xs font-semibold text-[#9A3412] hover:bg-[#FFEDD5] cursor-pointer"
        >
          <AlertOctagon className="w-3.5 h-3.5 text-[#C2410C]" />
          Report Suspicious / Needs Change
        </button>
      </div>

      {showTipBox && !savedAsValid && (
        <form
          onSubmit={handleSaveHelpful}
          className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 space-y-2"
        >
          <p className="text-xs font-bold text-[#14532D]">
            Share as a Validated Guide so other citizens see this worked today!
          </p>
          <input
            type="text"
            value={tipText}
            onChange={(e) => setTipText(e.target.value)}
            placeholder="Optional short tip for others (e.g. 'Counter 3 opened at 8:45 AM, no personal details')..."
            className="w-full rounded-xl border border-[#BBF7D0] bg-white px-3 py-1.5 text-xs text-[#1C1917]"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#166534] cursor-pointer"
            >
              {saving ? "Saving..." : "Confirm & Publish Validated Guide"}
            </button>
            <button
              type="button"
              onClick={() => setShowTipBox(false)}
              className="text-xs font-semibold text-[#57534E] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <ReportResponseModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        serviceId={serviceId}
        topicTitle={topicTitle}
        language={language}
      />
    </div>
  );
}
