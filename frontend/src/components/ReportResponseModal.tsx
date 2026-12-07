"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LanguageCode } from "@/lib/genui-schemas";
import { submitChangeReport } from "@/lib/api";
import { AlertOctagon, CheckCircle2, X } from "lucide-react";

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
  const [reportType, setReportType] = useState("suspicious_info");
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

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="w-full max-w-md rounded-3xl border border-[#E5DEC9] bg-[#FBF7F0] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-[#C2410C]">
                <AlertOctagon className="w-5 h-5" />
                <h3 className="text-lg font-bold text-[#1C1917]">
                  Report Suspicious / Needs Change
                </h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1 text-[#78716C] hover:bg-[#EFE7D6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {done ? (
              <div className="mt-5 rounded-2xl border border-[#15803D]/30 bg-[#F0FDF4] p-4 text-center">
                <CheckCircle2 className="mx-auto w-8 h-8 text-[#15803D]" />
                <p className="mt-2 font-bold text-[#14532D]">
                  Report Logged in Community Feedback!
                </p>
                <p className="mt-1 text-xs text-[#166534]">
                  Personal PII is automatically masked. Others can see this warning on the Feedback tab while moderators update it.
                </p>
                <button
                  onClick={() => {
                    setDone(false);
                    setDetails("");
                    setSuggestedChange("");
                    onClose();
                  }}
                  className="mt-4 rounded-xl bg-[#0F3D3E] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <p className="text-xs text-[#57534E]">
                  Did something look suspicious, inconsistent with the real office, or outdated? Write what needs to be changed below.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]">
                    Type of issue
                  </label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-sm"
                  >
                    <option value="suspicious_info">Suspicious / Unverified Claim</option>
                    <option value="inconsistency">Inconsistent with Government Office / Receipt</option>
                    <option value="outdated_rule">Fee, Floor, or Rule Changed Recently</option>
                    <option value="needs_change">Something Else Needs to Be Changed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]">
                    What looks wrong or suspicious?
                  </label>
                  <textarea
                    required
                    minLength={5}
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Explain what didn't match at the office or portal..."
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]">
                    What should it say instead? (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={suggestedChange}
                    onChange={(e) => setSuggestedChange(e.target.value)}
                    placeholder="e.g. One-day fee is now LKR 20,000, counter moved to 2nd floor..."
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl px-4 py-2 text-xs font-semibold text-[#57534E] hover:bg-[#EFE7D6] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-[#C2410C] px-4 py-2 text-xs font-bold text-white hover:bg-[#9A3412] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Submitting..." : "Submit Report"}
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
