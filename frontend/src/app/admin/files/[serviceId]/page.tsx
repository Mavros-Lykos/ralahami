"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AdminAuthError,
  AdminWorkflow,
  fetchWorkflow,
  patchWorkflowSummary,
  runWorkflowAudit,
} from "@/lib/admin-api";
import { useAdminSession } from "@/lib/admin-session";

export default function AdminFileDetailPage() {
  const params = useParams<{ serviceId: string }>();
  const serviceId = params.serviceId;
  const { signOut, refresh } = useAdminSession();
  const [file, setFile] = useState<AdminWorkflow | null>(null);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [auditing, setAuditing] = useState(false);
  const [error, setError] = useState("");
  const [savedAt, setSavedAt] = useState("");
  const [audits, setAudits] = useState<
    { url: string; status: string; error?: string; change_summary?: string }[]
  >([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchWorkflow(serviceId)
      .then((data) => {
        if (cancelled) return;
        setFile(data);
        setSummary(data.summary);
      })
      .catch((err) => {
        if (err instanceof AdminAuthError) {
          signOut();
          return;
        }
        if (!cancelled) setError(err instanceof Error ? err.message : "The file could not be opened.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [serviceId, signOut]);

  const save = async () => {
    setSaving(true);
    setError("");
    setSavedAt("");
    try {
      const updated = await patchWorkflowSummary(serviceId, summary);
      setFile(updated.workflow);
      setSummary(updated.workflow.summary);
      const closed = updated.closed_reports ?? 0;
      setSavedAt(
        closed > 0
          ? `Saved. Last checked ${updated.workflow.last_verified}. ${closed} related change ${closed === 1 ? "note" : "notes"} marked fixed.`
          : `Saved. Last checked ${updated.workflow.last_verified}.`
      );
      await refresh();
    } catch (err) {
      if (err instanceof AdminAuthError) {
        signOut();
        return;
      }
      setError(err instanceof Error ? err.message : "The file did not save.");
    } finally {
      setSaving(false);
    }
  };

  const audit = async () => {
    setAuditing(true);
    setError("");
    try {
      const result = await runWorkflowAudit(serviceId);
      setAudits(
        result.audits.map((item) => ({
          url: item.url,
          status: String(item.status),
          error: typeof item.error === "string" ? item.error : undefined,
          change_summary:
            typeof item.audit_notes === "string"
              ? item.audit_notes
              : typeof item.change_summary === "string"
                ? item.change_summary
                : typeof item.summary === "string"
                  ? item.summary
                  : undefined,
        }))
      );
    } catch (err) {
      if (err instanceof AdminAuthError) {
        signOut();
        return;
      }
      setError(err instanceof Error ? err.message : "The audit did not finish.");
    } finally {
      setAuditing(false);
    }
  };

  if (loading) {
    return <p className="text-base text-[#3d5a50]">Opening file…</p>;
  }
  if (!file) {
    return (
      <div>
        <p className="text-base text-[#7c2d12]">{error || "File not found."}</p>
        <Link href="/admin/files" className="mt-4 inline-block text-sm underline underline-offset-4">
          Back to files
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <header>
        <Link href="/admin/files" className="text-sm text-[#3d5a50] underline underline-offset-4">
          Files
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.02em]">{file.title}</h1>
        <p className="mt-2 text-base text-[#3d5a50]">
          {file.category} · last checked {file.last_verified}
        </p>
      </header>

      {error ? <p className="text-sm text-[#7c2d12]">{error}</p> : null}
      {savedAt ? <p className="text-sm text-[#14532d]">{savedAt}</p> : null}

      <section className="max-w-[46rem] space-y-3">
        <label className="block space-y-2">
          <span className="text-sm font-medium text-[#3d5a50]">Summary citizens see first</span>
          <textarea
            rows={6}
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base leading-7"
          />
        </label>
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving || summary.trim().length < 10}
          className="rounded-xl bg-[#0e4a3c] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save summary"}
        </button>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Routes in this file</h2>
        <div className="mt-6 space-y-8">
          {file.branches.map((branch) => (
            <article key={branch.branch_id}>
              <h3 className="text-lg font-semibold">{branch.label}</h3>
              <p className="mt-2 text-base leading-7 text-[#3d5a50]">{branch.description}</p>
              <ol className="mt-4 space-y-2 text-base leading-7">
                {branch.steps.map((step) => (
                  <li key={step.step_number}>
                    {step.step_number}. {step.title} — {step.department}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Official sources</h2>
            <p className="mt-2 text-base text-[#3d5a50]">
              Compare the file against the live pages before you publish a change.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void audit()}
            disabled={auditing}
            className="rounded-xl border border-[#dccfb2] bg-white px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {auditing ? "Reading pages…" : "Check against .gov.lk"}
          </button>
        </div>
        <ul className="mt-5 space-y-2">
          {file.source_urls.map((url) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="break-all text-base text-[#0e4a3c] underline underline-offset-4"
              >
                {url}
              </a>
            </li>
          ))}
        </ul>
        {audits.length > 0 ? (
          <ul className="mt-6 space-y-4 border-t border-[#dccfb2] pt-6">
            {audits.map((item) => (
              <li key={item.url} className="space-y-2">
                <p className="text-sm font-medium">{item.status.replaceAll("_", " ")}</p>
                <p className="break-all text-sm text-[#3d5a50]">{item.url}</p>
                {item.error ? <p className="text-sm text-[#7c2d12]">{item.error}</p> : null}
                {item.change_summary ? (
                  <p className="text-base leading-7 text-[#132c26]">{item.change_summary}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
