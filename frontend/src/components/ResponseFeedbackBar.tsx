"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LanguageCode } from "@/lib/genui-schemas";
import { saveValidatedGuide } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { AlertTriangle, CheckCircle2, Heart, Sparkles, ThumbsUp } from "lucide-react";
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
  const { t } = useI18n();
  const f = t.desk.feedback;

  const [thanked, setThanked] = useState(false);
  const [savedAsValid, setSavedAsValid] = useState(false);
  const [showTipBox, setShowTipBox] = useState(false);
  const [tipText, setTipText] = useState("");
  const [saving, setSaving] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const publishGuide = async (citizenTip?: string) => {
    if (savedAsValid) return;
    setSaving(true);
    try {
      await saveValidatedGuide({
        service_id: serviceId,
        topic_title: topicTitle,
        response_summary: responseSummary,
        steps_preview: stepsPreview,
        source_urls: sourceUrls,
        citizen_tip: citizenTip?.trim() || undefined,
      });
      setSavedAsValid(true);
      setShowTipBox(false);
    } finally {
      setSaving(false);
    }
  };

  const handleThanks = () => setThanked(true);

  const handleHelpful = () => {
    if (savedAsValid) return;
    setShowTipBox(true);
  };

  const handleCorrect = () => {
    publishGuide("Marked correct by a citizen.");
  };

  return (
    <section
      className="mt-5 rounded-2xl border border-[#dccfb2] bg-[#faf7ef] p-4 sm:p-5"
      aria-labelledby="reply-feedback-heading"
    >
      <h3 id="reply-feedback-heading" className="text-sm font-semibold text-[#132c26] sm:text-base">
        {f.heading}
      </h3>

      {thanked && !savedAsValid ? (
        <p className="mt-2 text-sm text-[#14532D]">{f.thanksDone}</p>
      ) : null}
      {savedAsValid ? (
        <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#14532D]">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          {f.savedDone}
        </p>
      ) : null}

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleThanks}
          disabled={thanked}
          className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-[#dccfb2] bg-white px-3 py-3 text-sm font-semibold text-[#132c26] transition hover:border-[#0e4a3c] disabled:opacity-50"
        >
          <Heart className="h-4 w-4 text-[#b4530a]" aria-hidden />
          {f.thanks}
        </button>

        <button
          type="button"
          onClick={handleHelpful}
          disabled={savedAsValid}
          className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-[#15803D]/40 bg-[#F0FDF4] px-3 py-3 text-sm font-semibold text-[#14532D] transition hover:bg-[#DCFCE7] disabled:opacity-50"
        >
          <ThumbsUp className="h-4 w-4" aria-hidden />
          {f.helpful}
        </button>

        <button
          type="button"
          onClick={handleCorrect}
          disabled={savedAsValid || saving}
          className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-[#0e4a3c]/35 bg-[#e7f6f0] px-3 py-3 text-sm font-semibold text-[#0e4a3c] transition hover:bg-[#d4ede4] disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" aria-hidden />
          {f.correct}
        </button>

        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-[#b4530a]/40 bg-[#FFF7ED] px-3 py-3 text-sm font-semibold text-[#7c2d12] transition hover:bg-[#FFEDD5]"
        >
          <AlertTriangle className="h-4 w-4" aria-hidden />
          {f.report}
        </button>
      </div>

      {showTipBox && !savedAsValid ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            publishGuide(tipText);
          }}
          className="mt-3 space-y-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3"
        >
          <p className="text-xs font-semibold text-[#14532D]">{f.tipPrompt}</p>
          <input
            type="text"
            value={tipText}
            onChange={(e) => setTipText(e.target.value)}
            placeholder={f.tipPlaceholder}
            className="w-full rounded-lg border border-[#BBF7D0] bg-white px-3 py-2 text-sm text-[#132c26]"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#15803D] px-3 py-2 text-xs font-bold text-white hover:bg-[#166534]"
            >
              {saving ? f.reportSending : f.tipPublish}
            </button>
            <button
              type="button"
              onClick={() => publishGuide()}
              disabled={saving}
              className="rounded-lg border border-[#15803D]/40 px-3 py-2 text-xs font-semibold text-[#14532D]"
            >
              {f.tipSkip}
            </button>
          </div>
        </form>
      ) : null}

      <p className="mt-4 text-xs leading-relaxed text-[#6b857a]">
        <Link href="/feedback?tab=reports" className="font-semibold text-[#0e4a3c] underline underline-offset-2">
          {f.checkReports}
        </Link>
      </p>

      <ReportResponseModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        serviceId={serviceId}
        topicTitle={topicTitle}
        language={language}
      />
    </section>
  );
}