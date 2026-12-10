"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CivicHeader } from "@/components/CivicHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LanguageCode } from "@/lib/genui-schemas";
import {
  API_BASE,
  confirmValidatedGuide,
  fetchChangeReports,
  submitChangeReport,
} from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { reportStatusLabel, reportStatusTone } from "@/lib/report-status";
import { CHANGE_REPORT_TAGS, changeReportSearchParams } from "@/lib/report-filters";
import { HashtagFilterBar } from "@/components/site/HashtagFilterBar";
import { PAGE_PORTRAITS } from "@/lib/ralahami-persona";
import { ReportStatusPipeline } from "@/components/site/ReportStatusPipeline";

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
  status_updated_at?: string | null;
  resolution_note?: string | null;
}

interface OfficeOption {
  service_id: string;
  title: string;
}

function FeedbackHubPage() {
  const { t, language } = useI18n();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<"validated" | "reports">(
    "validated"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [reportSearch, setReportSearch] = useState("");
  const [reportTag, setReportTag] = useState<string | null>(null);
  const [validated, setValidated] = useState<ValidatedGuide[]>([]);
  const [reports, setReports] = useState<ChangeReport[]>([]);
  const [confirmedIds, setConfirmedIds] = useState<Record<string, boolean>>({});
  const [topicTitle, setTopicTitle] = useState("");
  const [reportType, setReportType] = useState("suspicious_info");
  const [details, setDetails] = useState("");
  const [suggestedChange, setSuggestedChange] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [reportServiceId, setReportServiceId] = useState("general");
  const [offices, setOffices] = useState<OfficeOption[]>([]);

  const loadValidated = async (q = "") => {
    const valRes = await fetch(
      `${API_BASE}/api/feedback/validated${q ? `?q=${encodeURIComponent(q)}` : ""}`
    );
    if (valRes.ok) setValidated(await valRes.json());
  };

  const loadReports = async (search = reportSearch, tag = reportTag) => {
    const params = changeReportSearchParams(search, tag);
    const data = await fetchChangeReports(params);
    setReports(data);
  };

  useEffect(() => {
    void loadValidated();
    void loadReports("", null);
    void fetch(`${API_BASE}/api/processes`)
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: OfficeOption[]) => setOffices(Array.isArray(rows) ? rows : []))
      .catch(() => setOffices([]));
  }, []);

  useEffect(() => {
    if (activeTab !== "reports") return;
    const tick = () => {
      void loadReports(reportSearch, reportTag);
    };
    const id = window.setInterval(tick, 15000);
    const onFocus = () => tick();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [activeTab, reportSearch, reportTag]);

  useEffect(() => {
    if (searchParams.get("tab") === "reports") {
      setActiveTab("reports");
    }
  }, [searchParams]);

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
      await submitChangeReport({
        service_id: reportServiceId,
        topic_title: topicTitle.trim(),
        report_type: reportType,
        details: details.trim(),
        suggested_change: suggestedChange.trim() || undefined,
        reporter_language: language as LanguageCode,
      });
      await loadReports(reportSearch, reportTag);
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
    <div className="flex min-h-dvh min-w-0 flex-col overflow-x-hidden bg-[#faf7ef]">
      <CivicHeader />
      <main id="main" className="site-main page-bottom-safe max-w-3xl flex-1 py-5 sm:py-10">
        <header className="max-w-[40rem] min-w-0">
          <div className="flex items-start gap-4">
            <img
              src={PAGE_PORTRAITS.guides}
              alt=""
              className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white object-cover shadow-sm sm:h-20 sm:w-20"
            />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#132c26] sm:text-3xl md:text-4xl">
                Guides
              </h1>
              <p className="mt-3 text-base leading-7 text-[#3d5a50] sm:text-lg sm:leading-8">
                Working answers people confirmed, and a quiet place to report what changed.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-5 text-base font-semibold">
            <button
              onClick={() => setActiveTab("validated")}
              className={
                activeTab === "validated"
                  ? "text-[#0e4a3c] underline underline-offset-4"
                  : "text-[#3d5a50]"
              }
            >
              Working guides ({validated.length})
            </button>
            <button
              onClick={() => setActiveTab("reports")}
              className={
                activeTab === "reports"
                  ? "text-[#0e4a3c] underline underline-offset-4"
                  : "text-[#3d5a50]"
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
                loadValidated(e.target.value);
              }}
              placeholder="Search a guide"
              className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base text-[#132c26] placeholder:text-[#7a9a8c]"
            />

            <div className="mt-10 space-y-12">
              {validated.map((item) => (
                <article key={item.guidance_id} className="border-t border-[#dccfb2] pt-10">
                  <p className="text-sm text-[#3d5a50]">
                    Last check {formatDate(item.last_validated_at)} · {item.helpful_count} confirmed
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold leading-snug text-[#132c26]">
                    {item.topic_title}
                  </h2>
                  <p className="mt-4 text-lg leading-8 text-[#3d5a50]">
                    {item.response_summary}
                  </p>
                  {item.steps_preview.length > 0 ? (
                    <ol className="mt-5 space-y-2 text-base leading-8 text-[#132c26]">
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
              <h2 className="text-2xl font-semibold text-[#132c26]">
                Report a change
              </h2>
              <p className="text-base leading-8 text-[#3d5a50]">
                Personal numbers are stripped before the note is stored.
              </p>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5a50]">{t.guides.reportOffice}</span>
                <select
                  value={reportServiceId}
                  onChange={(e) => setReportServiceId(e.target.value)}
                  className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
                >
                  <option value="general">{t.guides.reportOfficeAny}</option>
                  {offices.map((office) => (
                    <option key={office.service_id} value={office.service_id}>
                      {office.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5a50]">Topic</span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5a50]">Category</span>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
                >
                  <option value="suspicious_info">Suspicious info</option>
                  <option value="inconsistency">Does not match the office</option>
                  <option value="outdated_rule">Fee or rule changed</option>
                  <option value="needs_change">Needs correction</option>
                </select>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5a50]">What changed</span>
                <textarea
                  required
                  minLength={5}
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base leading-7"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[#3d5a50]">Suggested fix</span>
                <textarea
                  rows={3}
                  value={suggestedChange}
                  onChange={(e) => setSuggestedChange(e.target.value)}
                  className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base leading-7"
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
              <h2 className="text-2xl font-semibold text-[#132c26]">
                Submitted notes
              </h2>
              <p className="text-base leading-8 text-[#3d5a50]">{t.guides.reportsCheckIntro}</p>

              <div className="space-y-3">
                <input
                  type="search"
                  value={reportSearch}
                  onChange={(e) => {
                    const value = e.target.value;
                    setReportSearch(value);
                    loadReports(value, reportTag);
                  }}
                  placeholder={t.guides.reportSearchPlaceholder}
                  className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base text-[#132c26] placeholder:text-[#7a9a8c]"
                />
                <HashtagFilterBar
                  tags={CHANGE_REPORT_TAGS}
                  activeTag={reportTag}
                  onToggle={(id) => {
                    setReportTag(id);
                    loadReports(reportSearch, id);
                  }}
                />
              </div>

              {reports.length === 0 ? (
                <p className="text-base leading-8 text-[#3d5a50]">
                  {reportSearch || reportTag ? t.guides.reportSearchEmpty : "No notes yet."}
                </p>
              ) : (
                reports.map((rep) => (
                  <article key={rep.report_id} className="border-t border-[#dccfb2] pt-8">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#dccfb2] bg-[#fffdf7] px-2.5 py-0.5 text-xs font-semibold text-[#0e4a3c]">
                        #
                        {CHANGE_REPORT_TAGS.find((tag) => tag.id === rep.report_type)?.hash.slice(1) ??
                          rep.report_type.replaceAll("_", "-")}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${reportStatusTone(rep.status)}`}
                      >
                        {reportStatusLabel(rep.status, t.guides)}
                      </span>
                      <span className="text-xs text-[#6b857a]">{formatDate(rep.created_at)}</span>
                    </div>
                    <ReportStatusPipeline
                      status={rep.status}
                      labels={{
                        open: t.guides.reportsStatusOpen,
                        review: t.guides.reportsStatusReview,
                        fixed: t.guides.reportsStatusFixed,
                        dismissed: t.guides.reportsStatusDismissed,
                      }}
                    />
                    <h3 className="mt-3 text-xl font-semibold text-[#132c26]">
                      {rep.topic_title}
                    </h3>
                    <p className="mt-3 text-base leading-8 text-[#3d5a50]">{rep.details}</p>
                    {rep.suggested_change ? (
                      <p className="mt-3 text-base leading-8 text-[#14532d]">
                        Suggested: {rep.suggested_change}
                      </p>
                    ) : null}
                    {rep.resolution_note ? (
                      <p className="mt-3 text-base leading-8 text-[#14532d]">{rep.resolution_note}</p>
                    ) : null}
                    {rep.status_updated_at ? (
                      <p className="mt-2 text-xs text-[#6b857a]">
                        Status updated {formatDate(rep.status_updated_at)}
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

export default function FeedbackHubPageWithSearch() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#faf7ef] text-[#3d5a50]">
          Loading…
        </div>
      }
    >
      <FeedbackHubPage />
    </Suspense>
  );
}
