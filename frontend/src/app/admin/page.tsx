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
          <div />
        )}
      </div>
    </div>
  );
}
