"use client";

import React, { useEffect, useState } from "react";
import { AdminAuthError, AdminCatalogMisses, fetchCatalogMisses } from "@/lib/admin-api";
import { useAdminSession } from "@/lib/admin-session";

function formatWhen(iso?: string | null) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function AdminMissesPage() {
  const { signOut } = useAdminSession();
  const [data, setData] = useState<AdminCatalogMisses | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCatalogMisses(7)
      .then(setData)
      .catch((err) => {
        if (err instanceof AdminAuthError) {
          signOut();
          return;
        }
        setError(err instanceof Error ? err.message : "Misses could not be loaded.");
      });
  }, [signOut]);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">Unanswered intents</h1>
        <p className="mt-3 max-w-[40rem] text-lg leading-8 text-[#3d5a50]">
          Top questions this week that did not open a checked file. Queries are redacted. No chats or photos are stored.
        </p>
      </header>

      {error ? <p className="text-sm text-[#7c2d12]">{error}</p> : null}
      {!data && !error ? <p className="text-base text-[#3d5a50]">Loading this week…</p> : null}

      {data ? (
        <>
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
              <p className="text-sm text-[#3d5a50]">Misses this week</p>
              <p className="mt-2 text-3xl font-semibold">{data.total_logged}</p>
            </div>
            <div className="rounded-2xl border border-[#dccfb2] bg-white px-5 py-6">
              <p className="text-sm text-[#3d5a50]">By reason</p>
              <ul className="mt-3 space-y-1 text-base text-[#132c26]">
                {Object.entries(data.by_reason).length === 0 ? (
                  <li className="text-[#3d5a50]">None yet.</li>
                ) : (
                  Object.entries(data.by_reason).map(([reason, count]) => (
                    <li key={reason}>
                      {reason.replaceAll("_", " ")} · {count}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">Top intents</h2>
            {data.top_queries.length === 0 ? (
              <p className="mt-6 text-base text-[#3d5a50]">No unanswered intents logged this week.</p>
            ) : (
              <ul className="mt-6 divide-y divide-[#dccfb2] border-t border-[#dccfb2]">
                {data.top_queries.map((item) => (
                  <li key={item.query} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <p className="text-base text-[#132c26]">{item.query}</p>
                      <p className="text-sm font-semibold text-[#3d5a50]">{item.count}×</p>
                    </div>
                    <p className="mt-2 text-sm text-[#3d5a50]">
                      {item.last_seen ? `Last seen ${formatWhen(item.last_seen)}` : "Time not recorded"}
                      {item.reasons
                        ? ` · ${Object.entries(item.reasons)
                            .map(([reason, count]) => `${reason.replaceAll("_", " ")} ${count}`)
                            .join(", ")}`
                        : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
