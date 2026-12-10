"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAdminSession } from "@/lib/admin-session";
import { probeOfficialSites } from "@/lib/admin-api";

export default function AdminDeskPage() {
  const { overview, refresh } = useAdminSession();
  const [probing, setProbing] = useState(false);
  const [probeError, setProbeError] = useState("");

  if (!overview) return null;

  const runProbe = async () => {
    setProbing(true);
    setProbeError("");
    try {
      await probeOfficialSites();
      await refresh();
    } catch (err) {
      setProbeError(err instanceof Error ? err.message : "The probe did not finish.");
    } finally {
      setProbing(false);
    }
  };

  const broken = overview.health.filter((item) => item.status !== "online").length;

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">Desk</h1>
        <p className="mt-3 max-w-[40rem] text-lg leading-8 text-[#3d5a50]">
          Open reports, checked files, and live site health. Citizen chats never land here.
        </p>
      </header>

      <section className="grid gap-6 sm:grid-cols-3">
        <Link href="/admin/inbox" className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Open inbox</p>
          <p className="mt-2 text-3xl font-semibold">{overview.flags.open + overview.reports.open}</p>
          <p className="mt-2 text-sm text-[#3d5a50]">
            {overview.flags.open} flags · {overview.reports.open} change notes
          </p>
        </Link>
        <Link href="/admin/files" className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Checked files</p>
          <p className="mt-2 text-3xl font-semibold">{overview.files.total}</p>
          <p className="mt-2 text-sm text-[#3d5a50]">Audited office routes</p>
        </Link>
        <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
          <p className="text-sm text-[#3d5a50]">Site checks</p>
          <p className="mt-2 text-3xl font-semibold">{overview.health.length}</p>
          <p className="mt-2 text-sm text-[#3d5a50]">
            {broken === 0 ? "All last seen working" : `${broken} need a look`}
          </p>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Questions outside the catalog</h2>
            <p className="mt-2 max-w-[40rem] text-base leading-7 text-[#3d5a50]">
              Top unanswered intents from the last 7 days. Redacted misses only — no chats, no photos, no identity numbers.
            </p>
          </div>
          <Link href="/admin/misses" className="text-sm font-semibold text-[#0e4a3c] underline underline-offset-4">
            Open this week
          </Link>
        </div>
        {overview.catalog_misses && overview.catalog_misses.total_logged > 0 ? (
          <ul className="mt-6 divide-y divide-[#dccfb2] border-t border-[#dccfb2]">
            {overview.catalog_misses.top_queries.map((item) => (
              <li key={item.query} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
                <p className="text-base text-[#132c26]">{item.query}</p>
                <p className="text-sm font-semibold text-[#3d5a50]">{item.count}×</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-base text-[#3d5a50]">No unanswered intents logged this week.</p>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Official sites</h2>
            <p className="mt-2 text-base leading-7 text-[#3d5a50]">
              Last measured from this desk. Run a check before you promote a trap.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void runProbe()}
            disabled={probing}
            className="rounded-xl bg-[#0e4a3c] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {probing ? "Checking…" : "Check sites now"}
          </button>
        </div>
        {probeError ? <p className="mt-3 text-sm text-[#7c2d12]">{probeError}</p> : null}
        <ul className="mt-8 divide-y divide-[#dccfb2] border-t border-[#dccfb2]">
          {overview.health.length === 0 ? (
            <li className="py-6 text-base text-[#3d5a50]">No check has been run yet.</li>
          ) : (
            overview.health.map((item) => (
              <li key={item.url} className="flex flex-wrap items-baseline justify-between gap-3 py-5">
                <div>
                  <p className="text-lg font-semibold">{item.label}</p>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block break-all text-sm text-[#0e4a3c] underline underline-offset-4"
                  >
                    {item.url}
                  </a>
                </div>
                <p className="text-sm text-[#3d5a50]">
                  {item.status} · {item.latency_ms} ms
                </p>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
