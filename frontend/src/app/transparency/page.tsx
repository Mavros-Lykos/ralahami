"use client";

import React, { useEffect, useState } from "react";
import { CivicHeader } from "@/components/CivicHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { API_BASE } from "@/lib/api";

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
    <div className="flex min-h-screen flex-col bg-[#f3f6f4]">
      <CivicHeader />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-6">
        <header className="max-w-[40rem]">
          <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[#143028] sm:text-4xl">
            Radar
          </h1>
          <p className="mt-4 text-lg leading-8 text-[#3d5c50]">
            Broken numbers and live checks on the government sites people actually use.
          </p>
          <button
            onClick={() => loadData(true)}
            disabled={probing}
            className="mt-6 rounded-xl bg-[#0e4a3c] px-5 py-3 text-base font-semibold text-white disabled:opacity-50"
          >
            {probing ? "Checking sites…" : "Check sites now"}
          </button>
        </header>

        <section className="mt-14">
          <h2 className="text-2xl font-semibold text-[#143028]">Citizen reports</h2>
          <p className="mt-3 text-base leading-8 text-[#3d5c50]">
            {flags.length} open notes from people who hit the same wall.
          </p>
          <div className="mt-8 space-y-8">
            {flags.map((f) => (
              <article key={f.flag_id} className="border-t border-[#c5ddd0] pt-8">
                <p className="text-sm font-medium text-[#8a3b12]">
                  {f.issue_type.replaceAll("_", " ")} · {f.department}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-[#143028]">{f.target_value}</h3>
                <p className="mt-3 text-base leading-8 text-[#3d5c50]">{f.description}</p>
                <button
                  onClick={() => handleUpvote(f.flag_id)}
                  className="mt-4 text-base font-semibold text-[#0e4a3c] underline underline-offset-4"
                >
                  Happened to me too ({f.upvotes})
                </button>
              </article>
            ))}
            {flags.length === 0 ? (
              <p className="text-base leading-8 text-[#3d5c50]">No reports yet.</p>
            ) : null}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-semibold text-[#143028]">Site checks</h2>
          <p className="mt-3 text-base leading-8 text-[#3d5c50]">
            {health.length} portals last measured from this desk.
          </p>
          <div className="mt-8 space-y-8">
            {health.map((item) => (
              <article key={item.url} className="border-t border-[#c5ddd0] pt-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="text-xl font-semibold text-[#143028]">{item.label}</h3>
                  <p className="text-sm font-medium text-[#3d5c50]">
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
                <p className="mt-3 text-base leading-8 text-[#3d5c50]">{item.note}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
