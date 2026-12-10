"use client";

import React from "react";

export function ListPager({
  page,
  pageCount,
  onPage,
  label,
  previousLabel,
  nextLabel,
  status,
}: {
  page: number;
  pageCount: number;
  onPage: (page: number) => void;
  label: string;
  previousLabel: string;
  nextLabel: string;
  status: string;
}) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label={label} className="mt-8 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        className="touch-target rounded-xl border border-[#dccfb2] bg-[#fffdf7] px-4 py-2 text-sm font-semibold text-[#0e4a3c] disabled:opacity-40"
      >
        {previousLabel}
      </button>
      <p className="text-sm font-medium text-[#3d5a50]" aria-live="polite">
        {status}
      </p>
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= pageCount}
        className="touch-target rounded-xl border border-[#dccfb2] bg-[#fffdf7] px-4 py-2 text-sm font-semibold text-[#0e4a3c] disabled:opacity-40"
      >
        {nextLabel}
      </button>
    </nav>
  );
}
