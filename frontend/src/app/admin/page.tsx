"use client";

import React, { useState } from "react";
import Link from "next/link";
import { API_BASE } from "@/lib/api";
import {
  ArrowLeft,
  CheckCircle2,
  FileJson,
  Lock,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";

interface FlagRecord {
  flag_id: string;
  service_id: string;
  department: string;
  issue_type: string;
  target_value: string;
  description: string;
  upvotes: number;
  status: string;
}

interface WorkflowRecord {
  service_id: string;
  title: string;
  category: string;
  summary: string;
  last_verified: string;
  source_urls: string[];
}

interface ChangeReportRecord {
  report_id: string;
  topic_title: string;
  report_type: string;
  details: string;
  suggested_change?: string | null;
  status: string;
  upvotes: number;
}

interface ModelStatusSnapshot {
  gemini_configured: boolean;
  skip_llm_for_catalog_defaults: boolean;
  tiers: {
    lite: string[];
    fast: string[];
    pro: string[];
  };
  active_cooldowns: Record<string, number>;
  cache_entries: number;
  stats: {
    llm_calls_total: number;
    zero_cost_skips: number;
    cache_hits: number;
    fallback_switches: number;
  };
}

export default function AdminConsolePage() {
  const [token, setToken] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [flags, setFlags] = useState<FlagRecord[]>([]);
  const [reports, setReports] = useState<ChangeReportRecord[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowRecord[]>([]);
  const [modelStatus, setModelStatus] = useState<ModelStatusSnapshot | null>(
    null
  );
  const [auditOutput, setAuditOutput] = useState<Record<string, unknown> | null>(
    null
  );
  const [editingSummary, setEditingSummary] = useState<{
    id: string;
    summary: string;
  } | null>(null);

  const loadAdminData = async (adminToken: string) => {
    setAuthError("");
    const [flagsRes, reportsRes, wfRes, modelsRes] = await Promise.all([
      fetch(`${API_BASE}/api/transparency/flags`),
      fetch(`${API_BASE}/api/feedback/reports`),
      fetch(`${API_BASE}/api/admin/workflows`, {
        headers: { "X-Admin-Token": adminToken },
      }),
      fetch(`${API_BASE}/api/admin/models/status`, {
        headers: { "X-Admin-Token": adminToken },
      }),
    ]);

    if (wfRes.status === 401) {
      setAuthError("Invalid Admin Token. Check backend/.env ADMIN_TOKEN.");
      setAuthed(false);
      return;
    }

    if (flagsRes.ok) setFlags(await flagsRes.json());
    if (reportsRes.ok) setReports(await reportsRes.json());
    if (modelsRes.ok) setModelStatus(await modelsRes.json());
    if (wfRes.ok) {
      setWorkflows(await wfRes.json());
      setAuthed(true);
    }
  };

  const updateFlagStatus = async (flagId: string, status: string) => {
    const res = await fetch(`${API_BASE}/api/admin/flags/${flagId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-Token": token,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setFlags((prev) =>
        prev.map((f) => (f.flag_id === flagId ? updated : f))
      );
    }
  };

  const deleteFlag = async (flagId: string) => {
    const res = await fetch(`${API_BASE}/api/admin/flags/${flagId}`, {
      method: "DELETE",
      headers: { "X-Admin-Token": token },
    });
    if (res.ok) {
      setFlags((prev) => prev.filter((f) => f.flag_id !== flagId));
    }
  };

  const updateReportStatus = async (reportId: string, status: string) => {
    const res = await fetch(`${API_BASE}/api/admin/reports/${reportId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-Token": token,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setReports((prev) =>
        prev.map((r) => (r.report_id === reportId ? updated : r))
      );
    }
  };

  const runDriftAudit = async (serviceId: string) => {
    setAuditOutput({ loading: true, serviceId });
    const res = await fetch(
      `${API_BASE}/api/admin/workflows/${serviceId}/audit`,
      {
        method: "POST",
        headers: { "X-Admin-Token": token },
      }
    );
    if (res.ok) {
      setAuditOutput(await res.json());
    }
  };

  const saveSummaryUpdate = async () => {
    if (!editingSummary) return;
    const wf = workflows.find((w) => w.service_id === editingSummary.id);
    if (!wf) return;
    const updated = {
      ...wf,
      summary: editingSummary.summary,
      last_verified: new Date().toISOString().slice(0, 10),
    };
    const res = await fetch(
      `${API_BASE}/api/admin/workflows/${wf.service_id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": token,
        },
        body: JSON.stringify(updated),
      }
    );
    if (res.ok) {
      const saved = await res.json();
      setWorkflows((prev) =>
        prev.map((w) => (w.service_id === saved.service_id ? saved : w))
      );
      setEditingSummary(null);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/transparency"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F3ECE0]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Radar
            </Link>
            <div>
              <h1 className="text-xl font-extrabold text-[#1C1917] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0F3D3E]" />
                Ralahami Civic Moderator Console
              </h1>
              <p className="text-xs text-[#57534E]">
                Zero-PII Admin · Manages public flags & `.gov.lk` workflow definitions only (zero citizen chat logs or photos).
              </p>
            </div>
          </div>
        </div>

        {!authed ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadAdminData(token);
            }}
            className="mx-auto max-w-md rounded-3xl border border-[#E5DEC9] bg-white p-6 shadow-sm space-y-3"
          >
            <div className="flex items-center gap-2 text-[#0F3D3E]">
              <Lock className="w-4 h-4" />
              <h2 className="text-base font-bold">Enter Moderator Token</h2>
            </div>
            <p className="text-xs text-[#57534E]">
              Configured via <code className="font-mono">ADMIN_TOKEN</code> in{" "}
              <code className="font-mono">backend/.env</code> (default local dev token:{" "}
              <code className="font-mono">ralahami-civic-admin</code>).
            </p>
            <input
              type="password"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Admin token..."
              className="w-full rounded-xl border border-[#D6CFC0] px-3 py-2 text-sm"
            />
            {authError && (
              <p className="text-xs font-semibold text-[#C2410C]">{authError}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F3D3E] py-2.5 text-xs font-bold text-white hover:bg-[#0B2D2E] cursor-pointer"
            >
              Unlock Moderator Console
            </button>
          </form>
        ) : (
          <>
            {/* Cost-Aware Model Orchestrator Monitor */}
            {modelStatus && (
              <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm space-y-3">
                <h2 className="text-base font-bold text-[#1C1917]">
                  Model Cost & Rate-Limit Failover Orchestrator
                </h2>
                <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
                  <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-3">
                    <p className="text-[10px] font-bold uppercase text-[#15803D]">
                      Zero-Cost Catalog Skips
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#14532D]">
                      {modelStatus.stats.zero_cost_skips}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F3FAF8] border border-[#0F3D3E]/20 p-3">
                    <p className="text-[10px] font-bold uppercase text-[#0F3D3E]">
                      Cache Hits (Saved Calls)
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#0F3D3E]">
                      {modelStatus.stats.cache_hits}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FBF7F0] border border-[#E5DEC9] p-3">
                    <p className="text-[10px] font-bold uppercase text-[#57534E]">
                      Live LLM Calls
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#1C1917]">
                      {modelStatus.stats.llm_calls_total}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFF7ED] border border-[#FDBA74] p-3">
                    <p className="text-[10px] font-bold uppercase text-[#9A3412]">
                      429/503 Failovers
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#C2410C]">
                      {modelStatus.stats.fallback_switches}
                    </p>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-3 text-[11px]">
                  <div className="rounded-xl bg-[#FBF7F0] p-2.5 border border-[#E5DEC9]">
                    <strong>LITE Chain:</strong> {modelStatus.tiers.lite.join(" → ")}
                  </div>
                  <div className="rounded-xl bg-[#FBF7F0] p-2.5 border border-[#E5DEC9]">
                    <strong>FAST Chain:</strong> {modelStatus.tiers.fast.join(" → ")}
                  </div>
                  <div className="rounded-xl bg-[#FBF7F0] p-2.5 border border-[#E5DEC9]">
                    <strong>PRO Chain:</strong> {modelStatus.tiers.pro.join(" → ")}
                  </div>
                </div>
              </section>
            )}

            {/* Flag Triage Queue */}
            <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-[#1C1917]">
                Public Flag Triage Queue ({flags.length})
              </h2>
              <div className="mt-3 space-y-2.5">
                {flags.map((f) => (
                  <div
                    key={f.flag_id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#EFE7D6] bg-[#FBF7F0] p-3.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#1C1917]">
                        {f.target_value}{" "}
                        <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] border border-[#D6CFC0]">
                          {f.status} · {f.upvotes} upvotes
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-[#57534E]">{f.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 shrink-0">
                      <button
                        onClick={() =>
                          updateFlagStatus(f.flag_id, "promoted_trap")
                        }
                        className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-200 cursor-pointer"
                      >
                        Promote Trap
                      </button>
                      <button
                        onClick={() =>
                          updateFlagStatus(f.flag_id, "resolved_fixed")
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-200 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Mark Fixed
                      </button>
                      <button
                        onClick={() => deleteFlag(f.flag_id)}
                        className="rounded-lg bg-red-100 p-1.5 text-red-800 hover:bg-red-200 cursor-pointer"
                        title="Delete spam/duplicate flag"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Change Reports Triage Queue */}
            <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-[#1C1917]">
                Suspicious / Change Reports Queue ({reports.length})
              </h2>
              <div className="mt-3 space-y-2.5">
                {reports.length === 0 ? (
                  <p className="text-xs text-[#57534E]">No pending change reports.</p>
                ) : (
                  reports.map((rep) => (
                    <div
                      key={rep.report_id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#FDBA74] bg-[#FFF7ED] p-3.5"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#9A3412]">
                          {rep.topic_title}{" "}
                          <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] border border-[#D6CFC0] text-[#44403C]">
                            {rep.status} · {rep.upvotes} votes
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-[#292524]">{rep.details}</p>
                        {rep.suggested_change && (
                          <p className="mt-1 text-xs text-[#14532D]">
                            <strong>Suggested:</strong> {rep.suggested_change}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 shrink-0">
                        <button
                          onClick={() =>
                            updateReportStatus(rep.report_id, "under_review")
                          }
                          className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900 cursor-pointer"
                        >
                          Under Review
                        </button>
                        <button
                          onClick={() =>
                            updateReportStatus(rep.report_id, "updated")
                          }
                          className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900 cursor-pointer"
                        >
                          Mark Updated
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Workflows & Drift Auditor */}
            <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-[#1C1917] flex items-center gap-2">
                <FileJson className="w-4 h-4 text-[#0F3D3E]" />
                JSON Workflow Catalog & `.gov.lk` Drift Auditor ({workflows.length})
              </h2>
              <div className="mt-3 space-y-3">
                {workflows.map((wf) => (
                  <div
                    key={wf.service_id}
                    className="rounded-2xl border border-[#EFE7D6] bg-[#FBF7F0] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#1C1917]">
                          {wf.title}
                        </p>
                        <p className="text-[11px] text-[#57534E]">
                          ID: {wf.service_id} · Last verified: {wf.last_verified}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            setEditingSummary({
                              id: wf.service_id,
                              summary: wf.summary,
                            })
                          }
                          className="rounded-lg border border-[#D6CFC0] bg-white px-2.5 py-1 text-xs font-semibold text-[#1C1917] hover:bg-[#F3ECE0] cursor-pointer"
                        >
                          Edit Summary
                        </button>
                        <button
                          onClick={() => runDriftAudit(wf.service_id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0F3D3E] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0B2D2E] cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Run .gov.lk Drift Audit
                        </button>
                      </div>
                    </div>

                    {editingSummary?.id === wf.service_id ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={editingSummary.summary}
                          onChange={(e) =>
                            setEditingSummary({
                              id: wf.service_id,
                              summary: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#D6CFC0] bg-white p-2 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={saveSummaryUpdate}
                            className="rounded-lg bg-[#15803D] px-3 py-1 text-xs font-bold text-white cursor-pointer"
                          >
                            Save to JSON
                          </button>
                          <button
                            onClick={() => setEditingSummary(null)}
                            className="rounded-lg px-3 py-1 text-xs text-[#57534E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-[#44403C]">{wf.summary}</p>
                    )}
                  </div>
                ))}
              </div>

              {auditOutput && (
                <pre className="mt-4 max-h-64 overflow-auto rounded-2xl bg-[#1C1917] p-4 text-[11px] text-amber-100">
                  {JSON.stringify(auditOutput, null, 2)}
                </pre>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

