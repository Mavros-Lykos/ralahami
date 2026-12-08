"use client";

import React, { useEffect, useState } from "react";
import { CivicHeader } from "@/components/CivicHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LanguageCode } from "@/lib/genui-schemas";
import {
  API_BASE,
  confirmValidatedGuide,
  submitChangeReport,
} from "@/lib/api";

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
      });
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f6f4]">
      <CivicHeader />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-6">
        <header className="max-w-[40rem]">
          <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[#143028] sm:text-4xl">
            Guides
          </h1>
          <p className="mt-4 text-lg leading-8 text-[#3d5c50]">
            Working answers people confirmed, and a quiet place to report what changed.
          </p>
          <div className="mt-6 flex flex-wrap gap-5 text-base font-semibold">
            <button
              onClick={() => setActiveTab("validated")}
              className={
                activeTab === "validated"
                  ? "text-[#0e4a3c] underline underline-offset-4"
                  : "text-[#3d5c50]"
              }
            >
              Working guides ({validated.length})
            </button>
            <button
              onClick={() => setActiveTab("reports")}
              className={
                activeTab === "reports"
                  ? "text-[#0e4a3c] underline underline-offset-4"
                  : "text-[#3d5c50]"
              }
            >
              Change notes ({reports.length})
            </button>
          </div>
        </header>

        {activeTab === "validated" ? (
          <section className="mt-12">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                loadFeedbackData(e.target.value);
              }}
              placeholder="Search a guide"
              className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base text-[#143028] placeholder:text-[#7a9a8c]"
            />

            <div className="mt-10 space-y-12">
              {validated.map((item) => (
                <article key={item.guidance_id} className="border-t border-[#c5ddd0] pt-10">
                  <p className="text-sm text-[#3d5c50]">
                    Last check {formatDate(item.last_validated_at)} · {item.helpful_count} confirmed
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold leading-snug text-[#143028]">
                    {item.topic_title}
                  </h2>
                  <p className="mt-4 text-lg leading-8 text-[#3d5c50]">
                    {item.response_summary}
                  </p>
                  {item.steps_preview.length > 0 ? (
                    <ol className="mt-5 space-y-2 text-base leading-8 text-[#143028]">
                      {item.steps_preview.map((st, idx) => (
                        <li key={idx}>{st}</li>
                      ))}
                    </ol>
                  ) : null}
                  {item.citizen_tips.length > 0 ? (
                    <ul className="mt-5 space-y-2 text-base leading-8 text-[#14532d]">
                      {item.citizen_tips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  ) : null}
                  {item.source_urls.length > 0 ? (
                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                      {item.source_urls.map((u) => (
                        <a
                          key={u}
                          href={u}
                          target="_blank"
                          rel="noreferrer"
                          className="break-all text-base text-[#0e4a3c] underline underline-offset-4"
                        >
                          {u.replace(/^https?:\/\//, "")}
                        </a>
                      ))}
                    </div>
                  ) : null}
                  <button
                    onClick={() => handleConfirmGuide(item.guidance_id)}
                    disabled={!!confirmedIds[item.guidance_id]}
                    className="mt-6 rounded-xl bg-[#0e4a3c] px-5 py-3 text-base font-semibold text-white disabled:opacity-60"
                  >
                    {confirmedIds[item.guidance_id]
                      ? "Marked as still working"
                      : "Still working today"}
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="mt-12 space-y-14">
            <form
              onSubmit={handleSubmitStandaloneReport}
              className="max-w-[40rem] space-y-6"
            >
              <h2 className="text-2xl font-semibold text-[#143028]">
                Report a change
              </h2>
              <p className="text-base leading-8 text-[#3d5c50]">
                Personal numbers are stripped before the note is stored.
              </p>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5c50]">Topic</span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5c50]">Category</span>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base"
                >
                  <option value="suspicious_info">Suspicious info</option>
                  <option value="inconsistency">Does not match the office</option>
                  <option value="outdated_rule">Fee or rule changed</option>
                  <option value="needs_change">Needs correction</option>
                </select>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5c50]">What changed</span>
                <textarea
                  required
                  minLength={5}
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base leading-7"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5c50]">Suggested fix</span>
                <textarea
                  rows={3}
                  value={suggestedChange}
                  onChange={(e) => setSuggestedChange(e.target.value)}
                  className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base leading-7"
                />
              </label>
              {reportSuccess ? (
                <p className="text-base text-[#14532d]">Report sent.</p>
              ) : null}
              <button
                type="submit"
                disabled={submittingReport}
                className="rounded-xl bg-[#0e4a3c] px-5 py-3 text-base font-semibold text-white disabled:opacity-50"
              >
                {submittingReport ? "Sending…" : "Send report"}
              </button>
            </form>

            <div className="space-y-10">
              <h2 className="text-2xl font-semibold text-[#143028]">
                Submitted notes
              </h2>
              {reports.length === 0 ? (
                <p className="text-base leading-8 text-[#3d5c50]">No notes yet.</p>
              ) : (
                reports.map((rep) => (
                  <article key={rep.report_id} className="border-t border-[#c5ddd0] pt-8">
                    <p className="text-sm text-[#8a3b12]">
                      {rep.report_type.replaceAll("_", " ")} · {rep.status}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold text-[#143028]">
                      {rep.topic_title}
                    </h3>
                    <p className="mt-3 text-base leading-8 text-[#3d5c50]">{rep.details}</p>
                    {rep.suggested_change ? (
                      <p className="mt-3 text-base leading-8 text-[#14532d]">
                        Suggested: {rep.suggested_change}
                      </p>
                    ) : null}
                    <button
                      onClick={() => handleUpvoteReport(rep.report_id)}
                      className="mt-4 text-base font-semibold text-[#0e4a3c] underline underline-offset-4"
                    >
                      Agree ({rep.upvotes})
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
