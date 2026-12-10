"use client";

import React from "react";
import { useAdminSession } from "@/lib/admin-session";

export default function AdminModelsPage() {
  const { overview } = useAdminSession();
  const models = overview?.models;
  if (!models) return null;

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">Models</h1>
        <p className="mt-3 max-w-[40rem] text-lg leading-8 text-[#3d5a50]">
          Cost and failover for the live desk. Catalog files do not spend a model call.
          The cache and the cooldowns are stored on this server and shared by every worker.
        </p>
      </header>

      <section className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Catalog skips</p>
          <p className="mt-2 text-3xl font-semibold">{models.stats.zero_cost_skips}</p>
        </div>
        <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Cache hits</p>
          <p className="mt-2 text-3xl font-semibold">{models.stats.cache_hits}</p>
        </div>
        <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Live model calls</p>
          <p className="mt-2 text-3xl font-semibold">{models.stats.llm_calls_total}</p>
        </div>
        <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Failovers</p>
          <p className="mt-2 text-3xl font-semibold">{models.stats.fallback_switches}</p>
        </div>
        <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Input tokens</p>
          <p className="mt-2 text-3xl font-semibold">{models.stats.input_tokens}</p>
        </div>
        <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Output tokens</p>
          <p className="mt-2 text-3xl font-semibold">{models.stats.output_tokens}</p>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold">Chains</h2>
        {(["lite", "fast", "pro"] as const).map((tier) => (
          <div key={tier}>
            <p className="text-sm font-medium uppercase tracking-wide text-[#3d5a50]">{tier}</p>
            <p className="mt-2 text-base leading-7 text-[#132c26]">{models.tiers[tier].join(" → ")}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
