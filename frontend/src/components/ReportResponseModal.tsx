"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { LanguageCode } from "@/lib/genui-schemas";
import { submitChangeReport } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

interface ReportResponseModalProps {
  open: boolean;
  onClose: () => void;
  serviceId: string;
  topicTitle: string;
  language: LanguageCode;
}

export function ReportResponseModal({
  open,
  onClose,
  serviceId,
  topicTitle,
  language,
}: ReportResponseModalProps) {
  const { t } = useI18n();
  const f = t.desk.feedback;

  const [reportType, setReportType] = useState("inconsistency");
  const [details, setDetails] = useState("");
  const [suggestedChange, setSuggestedChange] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (details.trim().length < 5) return;
    setSubmitting(true);
    try {
      await submitChangeReport({
        service_id: serviceId,
        topic_title: topicTitle,
        report_type: reportType,
        details: details.trim(),
        suggested_change: suggestedChange.trim() || undefined,
        reporter_language: language,
      });
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setDone(false);
    setDetails("");
    setSuggestedChange("");
    setReportType("inconsistency");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E5DEC9] bg-[#FBF7F0] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-[#b4530a]">
                <AlertTriangle className="h-5 w-5" aria-hidden />
                <h3 id="report-modal-title" className="text-lg font-bold text-[#132c26]">
                  {f.reportTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-full p-1 text-[#6b857a] hover:bg-[#EFE7D6]"
                aria-label={f.reportCancel}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {done ? (
              <div className="mt-5 rounded-2xl border border-[#15803D]/30 bg-[#F0FDF4] p-4 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#15803D]" />
                <p className="mt-2 font-bold text-[#14532D]">{f.reportDone}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#166534]">{f.reportDoneHint}</p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Link
                    href="/feedback?tab=reports"
                    className="rounded-xl bg-[#0e4a3c] px-4 py-2.5 text-xs font-semibold text-white"
                    onClick={resetAndClose}
                  >
                    {f.reportViewAll}
                  </Link>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="rounded-xl border border-[#dccfb2] px-4 py-2.5 text-xs font-semibold text-[#132c26]"
                  >
                    {f.reportCancel}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <p className="text-xs leading-relaxed text-[#3d5a50]">{f.reportIntro}</p>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]" htmlFor="report-type">
                    {f.reportType}
                  </label>
                  <select
                    id="report-type"
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="inconsistency">{f.reportTypeInconsistency}</option>
                    <option value="outdated_rule">{f.reportTypeOutdated}</option>
                    <option value="suspicious_info">{f.reportTypeSuspicious}</option>
                    <option value="needs_change">{f.reportTypeOther}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]" htmlFor="report-details">
                    {f.reportDetails}
                  </label>
                  <textarea
                    id="report-details"
                    required
                    minLength={5}
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]" htmlFor="report-suggest">
                    {f.reportSuggest}
                  </label>
                  <textarea
                    id="report-suggest"
                    rows={2}
                    value={suggestedChange}
                    onChange={(e) => setSuggestedChange(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="rounded-xl px-4 py-2 text-xs font-semibold text-[#3d5a50] hover:bg-[#EFE7D6]"
                  >
                    {f.reportCancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-[#b4530a] px-4 py-2 text-xs font-bold text-white hover:bg-[#7c2d12] disabled:opacity-50"
                  >
                    {submitting ? f.reportSending : f.reportSubmit}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}