"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { LanguageCode } from "@/lib/genui-schemas";
import {
  API_BASE,
  confirmValidatedGuide,
  submitChangeReport,
} from "@/lib/api";
import {
  AlertOctagon,
  ArrowLeft,
  BadgeCheck,
  CalendarCheck2,
  CheckCircle2,
  ExternalLink,
  Search,
  ThumbsUp,
} from "lucide-react";

interface ValidatedGuide {
  guidance_id: string;
  service_id: string;
  topic_title: string;
  response_summary: string;
  steps_preview: string[];
  source_urls: string[];
  helpful_count: number;
  needs_update_count: number;
  last_validated_at: string;
  citizen_tips: string[];
}

interface ChangeReport {
  report_id: string;
  service_id: string;
  topic_title: string;
  report_type: string;
  details: string;
  suggested_change?: string | null;
  status: string;
  upvotes: number;
  created_at: string;
}

export default function FeedbackHubPage() {
  const [activeTab, setActiveTab] = useState<"validated" | "reports">(
    "validated"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [validated, setValidated] = useState<ValidatedGuide[]>([]);
  const [reports, setReports] = useState<ChangeReport[]>([]);
  const [confirmedIds, setConfirmedIds] = useState<Record<string, boolean>>({});

  // Standalone report form
  const [topicTitle, setTopicTitle] = useState("");
  const [reportType, setReportType] = useState("suspicious_info");
  const [details, setDetails] = useState("");
  const [suggestedChange, setSuggestedChange] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const loadFeedbackData = async (q = "") => {
    const [valRes, repRes] = await Promise.all([
      fetch(
        `${API_BASE}/api/feedback/validated${
          q ? `?q=${encodeURIComponent(q)}` : ""
        }`
      ),
      fetch(`${API_BASE}/api/feedback/reports`),
    ]);
    if (valRes.ok) setValidated(await valRes.json());
    if (repRes.ok) setReports(await repRes.json());
  };

  useEffect(() => {
    loadFeedbackData();
  }, []);

  const handleConfirmGuide = async (guidanceId: string) => {
    if (confirmedIds[guidanceId]) return;
    const updated = await confirmValidatedGuide(guidanceId);
    setConfirmedIds((prev) => ({ ...prev, [guidanceId]: true }));
    setValidated((prev) =>
      prev.map((v) => (v.guidance_id === guidanceId ? updated : v))
    );
  };

  const handleUpvoteReport = async (reportId: string) => {
    const res = await fetch(
      `${API_BASE}/api/feedback/reports/${reportId}/upvote`,
      { method: "POST" }
    );
    if (res.ok) {
      const updated = await res.json();
      setReports((prev) =>
        prev.map((r) => (r.report_id === reportId ? updated : r))
      );
    }
  };

  const handleSubmitStandaloneReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topicTitle.trim().length < 3 || details.trim().length < 5) return;
    setSubmittingReport(true);
    try {
      const created = await submitChangeReport({
        service_id: "general",
        topic_title: topicTitle.trim(),
        report_type: reportType,
        details: details.trim(),
        suggested_change: suggestedChange.trim() || undefined,
        reporter_language: "en" as LanguageCode,
      });
      setReports((prev) => [created, ...prev]);
      setTopicTitle("");
      setDetails("");
      setSuggestedChange("");
      setReportSuccess(true);
      setTimeout(() => setReportSuccess(false), 3000);
    } finally {
      setSubmittingReport(false);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F3ECE0]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Ralahami Desk
            </Link>
            <div>
              <h1 className="text-xl font-extrabold text-[#1C1917] flex items-center gap-2">
                <BadgeCheck className="w-5 h-5 text-[#15803D]" />
                Community Feedback & Validated Guides
              </h1>
              <p className="text-xs text-[#57534E]">
                Access citizen-verified working responses with exact validation dates, or report anything suspicious that needs updating.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl border border-[#D6CFC0] bg-white p-1 text-xs font-bold">
            <button
              onClick={() => setActiveTab("validated")}
              className={`rounded-lg px-3.5 py-1.5 cursor-pointer ${
                activeTab === "validated"
                  ? "bg-[#15803D] text-white"
                  : "text-[#57534E]"
              }`}
            >
              ✓ Validated Guides ({validated.length})
            </button>
            <button
              onClick={() => setActiveTab("reports")}
              className={`rounded-lg px-3.5 py-1.5 cursor-pointer ${
                activeTab === "reports"
                  ? "bg-[#C2410C] text-white"
                  : "text-[#57534E]"
              }`}
            >
              ⚠️ Suspicious / Change Reports ({reports.length})
            </button>
          </div>
        </div>

        {activeTab === "validated" ? (
          <section className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadFeedbackData(searchQuery);
              }}
              className="flex gap-2 rounded-2xl border border-[#D6CFC0] bg-white p-2 shadow-2xs"
            >
              <Search className="w-4 h-4 text-[#78716C] my-auto ml-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  loadFeedbackData(e.target.value);
                }}
                placeholder="Search validated guides (e.g. A/L, Suhurupaya, driving license, passport)..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
            </form>

            <div className="space-y-4">
              {validated.map((item) => (
                <article
                  key={item.guidance_id}
                  className="rounded-3xl border border-[#BBF7D0] bg-white p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] border border-[#15803D]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                          <CalendarCheck2 className="w-3 h-3" />
                          Last Valid Response: {formatDate(item.last_validated_at)}
                        </span>
                        <span className="rounded-full bg-[#FBF7F0] border border-[#E5DEC9] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F3D3E]">
                          {item.helpful_count} citizens confirmed working
                        </span>
                        {item.needs_update_count > 0 && (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                            {item.needs_update_count} update check(s)
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 text-base font-bold text-[#1C1917]">
                        {item.topic_title}
                      </h2>
                    </div>

                    <button
                      onClick={() => handleConfirmGuide(item.guidance_id)}
                      disabled={!!confirmedIds[item.guidance_id]}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#166534] disabled:opacity-70 cursor-pointer"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      {confirmedIds[item.guidance_id]
                        ? "Confirmed Valid Today ✓"
                        : "Still Working Today (+1)"}
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-[#292524]">
                    {item.response_summary}
                  </p>

                  {item.steps_preview.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {item.steps_preview.map((st, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-[#FBF7F0] border border-[#E5DEC9] px-2.5 py-1 text-xs font-medium text-[#44403C]"
                        >
                          {st}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.citizen_tips.length > 0 && (
                    <div className="rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-3 text-xs text-[#14532D]">
                      <p className="font-bold uppercase text-[10px] tracking-wider">
                        Verified Citizen Field Notes (PII-Free):
                      </p>
                      <ul className="mt-1 space-y-1">
                        {item.citizen_tips.map((tip, i) => (
                          <li key={i}>• {tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.source_urls.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.source_urls.map((u) => (
                        <a
                          key={u}
                          href={u}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D3E] underline"
                        >
                          {u}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="grid gap-6 md:grid-cols-5">
            {/* Submit Suspicious / Change Request Form */}
            <form
              onSubmit={handleSubmitStandaloneReport}
              className="md:col-span-2 rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm space-y-3 h-fit"
            >
              <div className="flex items-center gap-2 text-[#C2410C]">
                <AlertOctagon className="w-5 h-5" />
                <h2 className="text-base font-bold text-[#1C1917]">
                  Report Suspicious Info or Request a Change
                </h2>
              </div>
              <p className="text-xs text-[#57534E]">
                Saw an outdated fee, wrong floor, suspicious claim, or something that changed at an office? Write it here — personal NIC/mobile numbers are automatically stripped.
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#44403C]">
                  Service / Topic
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="e.g. Passport One-Day Fee / Suhurupaya Counter"
                  className="mt-1 w-full rounded-xl border border-[#D6CFC0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#44403C]">
                  Category
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D6CFC0] px-3 py-2 text-sm"
                >
                  <option value="suspicious_info">Suspicious / Unverified Info</option>
                  <option value="inconsistency">Inconsistent with Real Office</option>
                  <option value="outdated_rule">Fee / Rule Changed</option>
                  <option value="needs_change">Needs Correction</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#44403C]">
                  What is wrong or suspicious?
                </label>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Describe what needs to be changed..."
                  className="mt-1 w-full rounded-xl border border-[#D6CFC0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#44403C]">
                  Suggested correction (Optional)
                </label>
                <textarea
                  rows={2}
                  value={suggestedChange}
                  onChange={(e) => setSuggestedChange(e.target.value)}
                  placeholder="What is the accurate info today?"
                  className="mt-1 w-full rounded-xl border border-[#D6CFC0] px-3 py-2 text-sm"
                />
              </div>

              {reportSuccess && (
                <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-2 text-xs font-bold text-[#14532D] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                  Report submitted! Moderators will review it.
                </div>
              )}

              <button
                type="submit"
                disabled={submittingReport}
                className="w-full rounded-xl bg-[#C2410C] py-2.5 text-xs font-bold text-white hover:bg-[#9A3412] disabled:opacity-50 cursor-pointer"
              >
                {submittingReport ? "Submitting..." : "Submit Change Report"}
              </button>
            </form>

            {/* Change Reports Feed */}
            <div className="md:col-span-3 space-y-3">
              <h2 className="text-base font-bold text-[#1C1917]">
                Submitted Inconsistency & Change Reports ({reports.length})
              </h2>
              {reports.length === 0 ? (
                <div className="rounded-2xl border border-[#E5DEC9] bg-white p-6 text-center text-xs text-[#57534E]">
                  No change reports submitted yet. Use the form or click “Report Suspicious / Needs Change” under any Ralahami response.
                </div>
              ) : (
                reports.map((rep) => (
                  <div
                    key={rep.report_id}
                    className="rounded-2xl border border-[#FDBA74] bg-[#FFF7ED] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#C2410C] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          {rep.report_type.replace("_", " ")}
                        </span>
                        <span className="rounded-full bg-white border border-[#E5DEC9] px-2 py-0.5 text-[10px] font-bold text-[#44403C]">
                          Status: {rep.status}
                        </span>
                      </div>

                      <button
                        onClick={() => handleUpvoteReport(rep.report_id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#C2410C]/35 bg-white px-2.5 py-1 text-xs font-bold text-[#9A3412] hover:bg-[#FFEDD5] cursor-pointer"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        Agree ({rep.upvotes})
                      </button>
                    </div>

                    <h3 className="text-sm font-bold text-[#9A3412]">
                      {rep.topic_title}
                    </h3>
                    <p className="text-xs text-[#292524]">{rep.details}</p>
                    {rep.suggested_change && (
                      <p className="rounded-xl bg-white border border-[#FDBA74] p-2.5 text-xs text-[#14532D]">
                        <strong>Suggested Change:</strong> {rep.suggested_change}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
