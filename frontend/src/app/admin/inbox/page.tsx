"use client";

import React, { useMemo, useState } from "react";
import { useAdminSession } from "@/lib/admin-session";
import {
  AdminAuthError,
  deleteFlag,
  patchFlagStatus,
  patchReportStatus,
} from "@/lib/admin-api";
import { StatusMark } from "@/components/admin/AdminFrame";

const FLAG_STATUSES = [
  "flagged_for_review",
  "verified_by_citizens",
  "promoted_trap",
  "resolved_fixed",
] as const;

const REPORT_STATUSES = ["open", "under_review", "updated", "dismissed"] as const;

export default function AdminInboxPage() {
  const { overview, refresh, signOut } = useAdminSession();
  const [tab, setTab] = useState<"flags" | "reports">("flags");
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState("");

  const flags = overview?.flags.items ?? [];
  const reports = overview?.reports.items ?? [];

  const openFlags = useMemo(
    () => flags.filter((item) => item.status !== "resolved_fixed"),
    [flags]
  );

  const run = async (id: string, work: () => Promise<void>) => {
    setBusyId(id);
    setError("");
    try {
      await work();
      await refresh();
    } catch (err) {
      if (err instanceof AdminAuthError) {
        signOut();
        return;
      }
      setError(err instanceof Error ? err.message : "That update did not save.");
    } finally {
      setBusyId("");
      setPendingDelete("");
    }
  };

  if (!overview) return null;

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">Inbox</h1>
        <p className="mt-3 max-w-[40rem] text-lg leading-8 text-[#3d5c50]">
          Citizen flags and change notes. Promote a trap only after you have checked the office file.
        </p>
        <div className="mt-6 flex flex-wrap gap-5 text-base font-semibold">
          <button
            type="button"
            onClick={() => setTab("flags")}
            className={tab === "flags" ? "text-[#0e4a3c] underline underline-offset-4" : "text-[#3d5c50]"}
          >
            Flags ({openFlags.length} open)
          </button>
          <button
            type="button"
            onClick={() => setTab("reports")}
            className={tab === "reports" ? "text-[#0e4a3c] underline underline-offset-4" : "text-[#3d5c50]"}
          >
            Change notes ({overview.reports.open} open)
          </button>
        </div>
      </header>

      {error ? <p className="text-sm text-[#8a3b12]">{error}</p> : null}

      {tab === "flags" ? (
        <ul className="divide-y divide-[#c5ddd0] border-t border-[#c5ddd0]">
          {flags.length === 0 ? (
            <li className="py-8 text-base text-[#3d5c50]">No flags yet.</li>
          ) : (
            flags.map((flag) => (
              <li key={flag.flag_id} className="space-y-4 py-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-xl font-semibold">{flag.target_value}</h2>
                  <StatusMark value={flag.status} />
                </div>
                <p className="text-sm text-[#3d5c50]">
                  {flag.department} · {flag.issue_type.replaceAll("_", " ")} · {flag.upvotes}{" "}
                  {flag.upvotes === 1 ? "mark" : "marks"}
                </p>
                <p className="max-w-[46rem] text-base leading-8 text-[#143028]">{flag.description}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-sm text-[#3d5c50]">
                    Status
                    <select
                      value={flag.status}
                      disabled={busyId === flag.flag_id}
                      onChange={(event) =>
                        void run(flag.flag_id, () =>
                          patchFlagStatus(flag.flag_id, event.target.value).then(() => undefined)
                        )
                      }
                      className="ml-2 rounded-lg border border-[#c5ddd0] bg-white px-2 py-1.5"
                    >
                      {FLAG_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </label>
                  {pendingDelete === flag.flag_id ? (
                    <>
                      <button
                        type="button"
                        disabled={busyId === flag.flag_id}
                        onClick={() =>
                          void run(flag.flag_id, () => deleteFlag(flag.flag_id).then(() => undefined))
                        }
                        className="text-sm font-semibold text-[#8a3b12] underline underline-offset-4"
                      >
                        Confirm delete
                      </button>
                      <button type="button" onClick={() => setPendingDelete("")} className="text-sm text-[#3d5c50]">
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDelete(flag.flag_id)}
                      className="text-sm text-[#3d5c50] underline underline-offset-4"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
      ) : (
        <ul className="divide-y divide-[#c5ddd0] border-t border-[#c5ddd0]">
          {reports.length === 0 ? (
            <li className="py-8 text-base text-[#3d5c50]">No change notes yet.</li>
          ) : (
            reports.map((report) => (
              <li key={report.report_id} className="space-y-4 py-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-xl font-semibold">{report.topic_title}</h2>
                  <StatusMark value={report.status} />
                </div>
                <p className="text-sm text-[#3d5c50]">
                  {report.report_type.replaceAll("_", " ")} · {report.upvotes}{" "}
                  {report.upvotes === 1 ? "agree" : "agrees"}
                </p>
                <p className="max-w-[46rem] text-base leading-8 text-[#143028]">{report.details}</p>
                {report.suggested_change ? (
                  <p className="max-w-[46rem] text-base leading-8 text-[#14532d]">
                    Suggested: {report.suggested_change}
                  </p>
                ) : null}
                <label className="block text-sm text-[#3d5c50]">
                  Status
                  <select
                    value={report.status}
                    disabled={busyId === report.report_id}
                    onChange={(event) =>
                      void run(report.report_id, () =>
                        patchReportStatus(report.report_id, event.target.value).then(() => undefined)
                      )
                    }
                    className="ml-2 rounded-lg border border-[#c5ddd0] bg-white px-2 py-1.5"
                  >
                    {REPORT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </label>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
