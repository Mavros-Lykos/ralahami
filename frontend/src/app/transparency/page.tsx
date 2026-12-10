"use client";

import React, { useEffect, useState } from "react";
import { CivicHeader } from "@/components/CivicHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { API_BASE, fetchTransparencyFlags, submitCitizenFlag } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { RADAR_FLAG_TAGS, radarFlagSearchParams } from "@/lib/report-filters";
import { HashtagFilterBar } from "@/components/site/HashtagFilterBar";
import { ListPager } from "@/components/site/ListPager";
import { PAGE_PORTRAITS } from "@/lib/ralahami-persona";
import { CheckCircle2, Users } from "lucide-react";

interface FlagRecord {
  flag_id: string;
  service_id: string;
  department: string;
  issue_type: string;
  target_value: string;
  description: string;
  upvotes: number;
  status: string;
  created_at: string;
}

interface HealthItem {
  service_id: string;
  label: string;
  url: string;
  status: string;
  http_code: number | null;
  latency_ms: number;
  note: string;
  checked_at: string;
}

interface OfficeOption {
  service_id: string;
  title: string;
}

function formatWhen(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function flagStatusLabel(status: string) {
  if (status === "resolved_fixed") return "Fixed";
  if (status === "promoted_trap") return "Noted as a trap";
  if (status === "verified_by_citizens") return "Confirmed by citizens";
  return "Open";
}

export default function TransparencyDashboardPage() {
  const { t, language } = useI18n();
  const [flags, setFlags] = useState<FlagRecord[]>([]);
  const [health, setHealth] = useState<HealthItem[]>([]);
  const [probing, setProbing] = useState(false);
  const [markedIds, setMarkedIds] = useState<Record<string, boolean>>({});
  const [flagSearch, setFlagSearch] = useState("");
  const [flagTag, setFlagTag] = useState<string | null>(null);
  const [offices, setOffices] = useState<OfficeOption[]>([]);
  const [serviceId, setServiceId] = useState("general");
  const [department, setDepartment] = useState("");
  const [issueType, setIssueType] = useState("dead_phone");
  const [targetValue, setTargetValue] = useState("");
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [flagError, setFlagError] = useState("");
  const [reportPage, setReportPage] = useState(1);
  const [healthPage, setHealthPage] = useState(1);
  const reportPageSize = 5;
  const healthPageSize = 6;

  const loadFlags = async (search = flagSearch, tag = flagTag) => {
    const params = radarFlagSearchParams(search, tag);
    setFlags(await fetchTransparencyFlags(params));
  };

  const loadData = async (refreshHealth = false) => {
    setProbing(true);
    try {
      await loadFlags(flagSearch, flagTag);
      const healthRes = await fetch(
        `${API_BASE}/api/transparency/health?refresh=${refreshHealth}`
      );
      if (healthRes.ok) setHealth(await healthRes.json());
    } finally {
      setProbing(false);
    }
  };

  useEffect(() => {
    void loadData(false);
    void fetch(`${API_BASE}/api/processes`)
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: OfficeOption[]) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setOffices(rows);
          setServiceId(rows[0].service_id);
        }
      })
      .catch(() => setOffices([]));
  }, []);

  const handleUpvote = async (flagId: string) => {
    const res = await fetch(
      `${API_BASE}/api/transparency/flags/${flagId}/upvote`,
      { method: "POST" }
    );
    if (res.ok) {
      const updated = await res.json();
      setFlags((prev) =>
        prev.map((f) => (f.flag_id === flagId ? updated : f))
      );
      setMarkedIds((prev) => ({ ...prev, [flagId]: true }));
    }
  };

  const handleFlag = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!targetValue.trim() || description.trim().length < 5 || !department.trim()) return;
    setSending(true);
    setFlagError("");
    try {
      await submitCitizenFlag({
        service_id: serviceId || "general",
        department: department.trim(),
        issue_type: issueType,
        target_value: targetValue.trim(),
        description: description.trim(),
        reporter_language: language,
      });
      setTargetValue("");
      setDescription("");
      setSent(true);
      setReportPage(1);
      await loadFlags(flagSearch, flagTag);
      window.setTimeout(() => setSent(false), 3000);
    } catch (err) {
      setFlagError(err instanceof Error ? err.message : "The flag did not send.");
    } finally {
      setSending(false);
    }
  };

  const reportPageCount = Math.max(1, Math.ceil(flags.length / reportPageSize));
  const safeReportPage = Math.min(reportPage, reportPageCount);
  const visibleFlags = flags.slice(
    (safeReportPage - 1) * reportPageSize,
    safeReportPage * reportPageSize
  );
  const healthPageCount = Math.max(1, Math.ceil(health.length / healthPageSize));
  const safeHealthPage = Math.min(healthPage, healthPageCount);
  const visibleHealth = health.slice(
    (safeHealthPage - 1) * healthPageSize,
    safeHealthPage * healthPageSize
  );
  const pageStatus = (page: number, pages: number) =>
    t.radar.pageStatus.replace("{page}", String(page)).replace("{pages}", String(pages));

  const lastChecked = health.reduce<string | null>((latest, item) => {
    if (!item.checked_at) return latest;
    if (!latest || item.checked_at > latest) return item.checked_at;
    return latest;
  }, null);

  return (
    <div className="flex min-h-dvh min-w-0 flex-col overflow-x-hidden bg-[#faf7ef]">
      <CivicHeader />
      <main id="main" className="site-main page-bottom-safe max-w-3xl flex-1 py-5 sm:py-10">
        <header className="max-w-[40rem] min-w-0">
          <div className="flex items-start gap-4">
            <img
              src={PAGE_PORTRAITS.radar}
              alt=""
              className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white object-cover shadow-sm sm:h-20 sm:w-20"
            />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#132c26] sm:text-3xl md:text-4xl">
                Radar
              </h1>
              <p className="mt-3 text-base leading-7 text-[#3d5a50] sm:text-lg sm:leading-8">
                Broken numbers and live checks on the government sites people actually use.
              </p>
            </div>
          </div>
          <button
            onClick={() => loadData(true)}
            disabled={probing}
            className="mt-6 rounded-xl bg-[#0e4a3c] px-5 py-3 text-base font-semibold text-white disabled:opacity-50"
          >
            {probing ? "Checking sites…" : "Check sites now"}
          </button>
        </header>

        <section className="mt-14">
          <h2 className="text-2xl font-semibold text-[#132c26]">{t.radar.flagTitle}</h2>
          <p className="mt-3 text-base leading-8 text-[#3d5a50]">{t.radar.flagIntro}</p>
          <form onSubmit={handleFlag} className="mt-6 max-w-[40rem] space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[#3d5a50]">{t.radar.flagOffice}</span>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
              >
                {offices.map((office) => (
                  <option key={office.service_id} value={office.service_id}>
                    {office.title}
                  </option>
                ))}
                <option value="general">Another office</option>
              </select>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[#3d5a50]">{t.radar.flagDepartment}</span>
              <input
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
              />
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[#3d5a50]">What went wrong</span>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
              >
                <option value="dead_phone">Phone number not answering</option>
                <option value="broken_link">Website or portal broken</option>
                <option value="wrong_hotline_info">Helpline or counter gave wrong information</option>
                <option value="hidden_qr">Appointment detail only on the office wall</option>
                <option value="carrier_locked">Number did not work from this phone</option>
              </select>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[#3d5a50]">{t.radar.flagTarget}</span>
              <input
                required
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
              />
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[#3d5a50]">{t.radar.flagDetails}</span>
              <textarea
                required
                minLength={5}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base leading-7"
              />
            </label>
            {flagError ? <p className="text-sm text-[#7c2d12]">{flagError}</p> : null}
            {sent ? <p className="text-base text-[#14532d]">{t.radar.flagSent}</p> : null}
            <button
              type="submit"
              disabled={sending}
              className="rounded-xl bg-[#0e4a3c] px-5 py-3 text-base font-semibold text-white disabled:opacity-50"
            >
              {sending ? t.radar.flagSending : t.radar.flagSubmit}
            </button>
          </form>
        </section>

        <section id="radar-reports" className="mt-14 scroll-mt-4">
          <h2 className="text-2xl font-semibold text-[#132c26]">Citizen reports</h2>
          <p className="mt-3 text-base leading-8 text-[#3d5a50]">
            {flags.length} {flags.length === 1 ? "note" : "notes"} from people who hit the same wall.
          </p>

          <div className="mt-6 space-y-3">
            <input
              type="search"
              value={flagSearch}
              onChange={(e) => {
                const value = e.target.value;
                setFlagSearch(value);
                setReportPage(1);
                void loadFlags(value, flagTag);
              }}
              placeholder={t.radar.flagSearchPlaceholder}
              className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base text-[#132c26] placeholder:text-[#7a9a8c]"
            />
            <HashtagFilterBar
              tags={RADAR_FLAG_TAGS}
              activeTag={flagTag}
              onToggle={(id) => {
                setFlagTag(id);
                setReportPage(1);
                void loadFlags(flagSearch, id);
              }}
            />
          </div>

          <div className="mt-8 space-y-8">
            {visibleFlags.map((f) => (
              <article key={f.flag_id} className="border-t border-[#dccfb2] pt-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#dccfb2] bg-[#fffdf7] px-2.5 py-0.5 text-xs font-semibold text-[#0e4a3c]">
                    #
                    {RADAR_FLAG_TAGS.find((tag) => tag.id === f.issue_type)?.hash.slice(1) ??
                      f.issue_type.replaceAll("_", "-")}
                  </span>
                  <span className="text-sm font-medium text-[#7c2d12]">{f.department}</span>
                  <span className="text-xs font-semibold text-[#3d5a50]">{flagStatusLabel(f.status)}</span>
                </div>
                <h3 className="mt-2 text-xl font-semibold text-[#132c26]">{f.target_value}</h3>
                <p className="mt-3 text-base leading-8 text-[#3d5a50]">{f.description}</p>
                <p className="mt-3 text-xs font-medium text-[#6b857a]">
                  {f.upvotes} {f.upvotes === 1 ? t.radar.happenedCountOne : t.radar.happenedCount}
                  {f.created_at ? ` · ${formatWhen(f.created_at)}` : ""}
                </p>
                <button
                  type="button"
                  onClick={() => handleUpvote(f.flag_id)}
                  disabled={!!markedIds[f.flag_id]}
                  className={`touch-target mt-4 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-semibold shadow-sm transition active:scale-[0.99] sm:w-auto sm:min-w-[14rem] ${
                    markedIds[f.flag_id]
                      ? "cursor-default border-[#15803D]/45 bg-[#F0FDF4] text-[#14532D]"
                      : "border-[#0e4a3c] bg-[#0e4a3c] text-white hover:bg-[#0a352c]"
                  }`}
                >
                  {markedIds[f.flag_id] ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
                      {t.radar.happenedDone}
                    </>
                  ) : (
                    <>
                      <Users className="h-4 w-4 shrink-0" aria-hidden />
                      {t.radar.happenedToMe}
                    </>
                  )}
                </button>
              </article>
            ))}
            {flags.length === 0 ? (
              <p className="text-base leading-8 text-[#3d5a50]">
                {flagSearch || flagTag ? t.radar.flagSearchEmpty : t.radar.emptyReports}
              </p>
            ) : null}
          </div>
          <ListPager
            page={safeReportPage}
            pageCount={reportPageCount}
            onPage={(page) => {
              setReportPage(page);
              document.getElementById("radar-reports")?.scrollIntoView({ block: "start" });
            }}
            label={t.radar.reportsPages}
            previousLabel={t.radar.pagePrevious}
            nextLabel={t.radar.pageNext}
            status={pageStatus(safeReportPage, reportPageCount)}
          />
        </section>

        <section id="radar-checks" className="mt-16 scroll-mt-4">
          <h2 className="text-2xl font-semibold text-[#132c26]">Site checks</h2>
          <p className="mt-3 text-base leading-8 text-[#3d5a50]">
            {health.length} portals measured from this desk.
            {lastChecked ? ` ${t.radar.lastChecked} ${formatWhen(lastChecked)}.` : ""}
          </p>
          <div className="mt-8 space-y-8">
            {visibleHealth.map((item) => (
              <article key={item.url} className="border-t border-[#dccfb2] pt-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="text-xl font-semibold text-[#132c26]">{item.label}</h3>
                  <p className="text-sm font-medium text-[#3d5a50]">
                    {item.status} · {item.latency_ms} ms
                  </p>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block break-all text-base text-[#0e4a3c] underline underline-offset-4"
                >
                  {item.url}
                </a>
                <p className="mt-3 text-base leading-8 text-[#3d5a50]">{item.note}</p>
                {item.checked_at ? (
                  <p className="mt-2 text-xs text-[#6b857a]">
                    {t.radar.lastChecked} {formatWhen(item.checked_at)}
                  </p>
                ) : null}
              </article>
            ))}
            {health.length === 0 && !probing ? (
              <p className="text-base leading-8 text-[#3d5a50]">{t.radar.healthEmpty}</p>
            ) : null}
          </div>
          <ListPager
            page={safeHealthPage}
            pageCount={healthPageCount}
            onPage={(page) => {
              setHealthPage(page);
              document.getElementById("radar-checks")?.scrollIntoView({ block: "start" });
            }}
            label={t.radar.checksPages}
            previousLabel={t.radar.pagePrevious}
            nextLabel={t.radar.pageNext}
            status={pageStatus(safeHealthPage, healthPageCount)}
          />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
