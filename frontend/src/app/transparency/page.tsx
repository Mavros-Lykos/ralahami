"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE } from "@/lib/api";
import {
  ArrowLeft,
  RefreshCw,
  ThumbsUp,
  AlertTriangle,
  Globe,
  ShieldAlert,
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

export default function TransparencyDashboardPage() {
  const [flags, setFlags] = useState<FlagRecord[]>([]);
  const [health, setHealth] = useState<HealthItem[]>([]);
  const [probing, setProbing] = useState(false);

  const loadData = async (refreshHealth = false) => {
    if (refreshHealth) setProbing(true);
    try {
      const [flagsRes, healthRes] = await Promise.all([
        fetch(`${API_BASE}/api/transparency/flags`),
        fetch(`${API_BASE}/api/transparency/health?refresh=${refreshHealth}`),
      ]);
      if (flagsRes.ok) setFlags(await flagsRes.json());
      if (healthRes.ok) setHealth(await healthRes.json());
    } finally {
      setProbing(false);
    }
  };

  useEffect(() => {
    loadData(false);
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
                <ShieldAlert className="w-5 h-5 text-[#C2410C]" />
                Civic Transparency & Broken System Radar
              </h1>
              <p className="text-xs text-[#57534E]">
                Live `.gov.lk` portal health checks + citizen-verified dead phone numbers, carrier locks & missing guidance.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6CFC0] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F3ECE0]"
            >
              Moderator Console
            </Link>
            <button
              onClick={() => loadData(true)}
              disabled={probing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D3E] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B2D2E] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${probing ? "animate-spin" : ""}`} />
              {probing ? "Probing .gov.lk Portals..." : "Run Live .gov.lk Probe"}
            </button>
          </div>
        </div>

        {/* Citizen Reports Ledger */}
        <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-[#1C1917] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C2410C]" />
            Citizen-Reported Friction & System Gaps ({flags.length})
          </h2>
          <p className="mt-1 text-xs text-[#57534E]">
            When citizens confirm the same broken phone line, wall-only QR, or 1919 misinformation, Ralahami surfaces it automatically to protect the next person.
          </p>

          <div className="mt-4 space-y-3">
            {flags.map((f) => (
              <div
                key={f.flag_id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#FDBA74] bg-[#FFF7ED] p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#C2410C] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                      {f.issue_type.replace("_", " ")}
                    </span>
                    <span className="text-xs font-bold text-[#1C1917]">
                      {f.department}
                    </span>
                    <span className="rounded-full bg-white border border-[#E5DEC9] px-2 py-0.5 text-[10px] font-semibold text-[#57534E]">
                      {f.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#9A3412]">
                    Target: {f.target_value}
                  </p>
                  <p className="text-xs text-[#44403C]">{f.description}</p>
                </div>

                <button
                  onClick={() => handleUpvote(f.flag_id)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#C2410C]/40 bg-white px-3.5 py-2 text-xs font-bold text-[#9A3412] hover:bg-[#FFEDD5] cursor-pointer"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  Happened to me too ({f.upvotes})
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Live .gov.lk Health Monitor */}
        <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-[#1C1917] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#0F3D3E]" />
            Live `.gov.lk` Portal Reachability ({health.length})
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {health.map((item) => (
              <div
                key={item.url}
                className="rounded-2xl border border-[#EFE7D6] bg-[#FBF7F0] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#1C1917]">{item.label}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      item.status === "online"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.status === "degraded"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-red-100 text-red-900"
                    }`}
                  >
                    {item.status} · {item.latency_ms}ms
                  </span>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-xs text-[#0F3D3E] underline break-all"
                >
                  {item.url}
                </a>
                <p className="mt-1 text-[11px] text-[#57534E]">{item.note}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

