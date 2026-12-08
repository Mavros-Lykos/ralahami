"use client";

import React, { type ReactNode } from "react";

export const tone = {
  paper: "bg-[#f7faf8]",
  ink: "text-[#143028]",
  mute: "text-[#3d5c50]",
  line: "border-[#c5ddd0]",
  accent: "bg-[#0e4a3c] text-white",
  warnPaper: "bg-[#fff8f1]",
  warnInk: "text-[#8a3b12]",
  warnLine: "border-[#f0c9a8]",
  okPaper: "bg-[#eef7f2]",
  okInk: "text-[#14532d]",
} as const;

export function GenShell({
  children,
  toneName = "paper",
}: {
  children: ReactNode;
  toneName?: "paper" | "warn" | "ok";
}) {
  const surface =
    toneName === "warn"
      ? `${tone.warnPaper} ${tone.warnLine}`
      : toneName === "ok"
        ? `${tone.okPaper} border-[#b7d4c4]`
        : `bg-white ${tone.line}`;

  return (
    <section className={`rounded-2xl border ${surface} px-5 py-6 sm:px-7 sm:py-8`}>
      {children}
    </section>
  );
}

export function GenTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className={`text-[1.35rem] font-semibold leading-snug tracking-[-0.02em] ${tone.ink}`}>
      {children}
    </h3>
  );
}

export function GenBody({ children }: { children: ReactNode }) {
  return <p className={`mt-3 text-base leading-8 ${tone.mute}`}>{children}</p>;
}

export function GenMeta({ children }: { children: ReactNode }) {
  return <p className={`text-sm leading-6 ${tone.mute}`}>{children}</p>;
}

export function PlacePicture({
  query,
  label,
}: {
  query: string;
  label?: string;
}) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  return (
    <figure className="mt-5 overflow-hidden rounded-xl border border-[#c5ddd0] bg-[#e8f0eb]">
      <div className="aspect-[16/9] w-full">
        <iframe
          title={label || query}
          src={src}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      {label ? (
        <figcaption className={`border-t border-[#c5ddd0] px-4 py-3 text-sm ${tone.mute}`}>
          {label}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function SoftDetails({
  summary,
  children,
  open = false,
}: {
  summary: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details
      open={open}
      className="group mt-5 rounded-xl border border-[#c5ddd0] bg-[#f7faf8] px-4 py-3 open:pb-4"
    >
      <summary className={`cursor-pointer list-none text-base font-semibold ${tone.ink} marker:content-none [&::-webkit-details-marker]:hidden`}>
        <span className="inline-flex w-full items-center justify-between gap-3">
          {summary}
          <span className={`text-sm font-medium ${tone.mute} group-open:hidden`}>Show</span>
          <span className={`hidden text-sm font-medium ${tone.mute} group-open:inline`}>Hide</span>
        </span>
      </summary>
      <div className="mt-4 space-y-4 border-t border-[#c5ddd0] pt-4">{children}</div>
    </details>
  );
}
