"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LanguageCode } from "@/lib/genui-schemas";
import { submitCitizenFlag } from "@/lib/api";
import { Flag, X, CheckCircle2 } from "lucide-react";

interface FlagBrokenModalProps {
  open: boolean;
  onClose: () => void;
  serviceId: string;
  department: string;
  defaultTarget?: string;
  language: LanguageCode;
}

export function FlagBrokenModal({
  open,
  onClose,
  serviceId,
  department,
  defaultTarget = "",
  language,
}: FlagBrokenModalProps) {
  const [issueType, setIssueType] = useState("dead_phone");
  const [targetValue, setTargetValue] = useState(defaultTarget);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetValue.trim() || description.trim().length < 5) return;
    setSubmitting(true);
    try {
      await submitCitizenFlag({
        service_id: serviceId,
        department,
        issue_type: issueType,
        target_value: targetValue.trim(),
        description: description.trim(),
        reporter_language: language,
      });
      setSubmitted(true);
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
                <Flag className="w-5 h-5" />
                <h3 className="text-lg font-bold text-[#1C1917]">
                  Flag Broken Government Info
                </h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1 text-[#78716C] hover:bg-[#EFE7D6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="mt-5 rounded-2xl border border-[#15803D]/30 bg-[#F0FDF4] p-4 text-center">
                <CheckCircle2 className="mx-auto w-8 h-8 text-[#15803D]" />
                <p className="mt-2 font-bold text-[#14532D]">
                  Thank you — Logged on Ralahami’s Transparency Board!
                </p>
                <p className="mt-1 text-xs text-[#166534]">
                  You just saved the next citizen from wasting a trip. Authorities and other citizens can now see this alert.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    onClose();
                  }}
                  className="mt-4 rounded-xl bg-[#0F3D3E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B2D2E] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <p className="text-xs text-[#57534E]">
                  Help protect fellow citizens. Report dead phone numbers, carrier locks, broken `.gov.lk` links, or misleading 1919 advice.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]">
                    What went wrong?
                  </label>
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  >
                    <option value="dead_phone">Phone number not answering / disconnected</option>
                    <option value="carrier_locked">Number only works from one carrier (e.g. Mobitel)</option>
                    <option value="broken_link">Website / portal link broken or timing out</option>
                    <option value="wrong_hotline_info">1919 or counter staff gave wrong/incomplete info</option>
                    <option value="hidden_qr">QR code / appointment link only visible on office wall</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]">
                    Phone number, URL, or Counter
                  </label>
                  <input
                    type="text"
                    required
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    placeholder="e.g. 011-2784208 or mfa.gov.lk"
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C]">
                    What actually happened?
                  </label>
                  <textarea
                    required
                    minLength={5}
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Called 5 times from Dialog, dead line. Staff at Battaramulla told us only Mobitel connects..."
                    className="mt-1 w-full rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-sm text-[#1C1917]"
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
                    {submitting ? "Logging Flag..." : "Flag & Warn Citizens"}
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
