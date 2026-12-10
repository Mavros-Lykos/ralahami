"use client";

import React, { useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

export const tone = {
  paper: "bg-[#fffdf7]",
  ink: "text-[#132c26]",
  mute: "text-[#3d5a50]",
  faint: "text-[#6b857a]",
  line: "border-[#dccfb2]",
  accent: "bg-[#0e4a3c] text-white",
  warnPaper: "bg-[#fdf3e3]",
  warnInk: "text-[#7c2d12]",
  warnLine: "border-[#e8c97a]",
  okPaper: "bg-[#eef5ee]",
  okInk: "text-[#1b4d2e]",
} as const;

export function GenShell({
  children,
  toneName = "paper",
  className = "",
}: {
  children: ReactNode;
  toneName?: "paper" | "warn" | "ok";
  className?: string;
}) {
  const surface =
    toneName === "warn"
      ? `${tone.warnPaper} ${tone.warnLine}`
      : toneName === "ok"
        ? `${tone.okPaper} border-[#bfd6c2]`
        : `${tone.paper} ${tone.line}`;

  return (
    <section
      className={`genui-card reveal-scale relative max-w-full overflow-hidden rounded-2xl border ${surface} px-4 py-5 shadow-[0_1px_2px_rgba(19,44,38,0.06),0_10px_28px_-18px_rgba(19,44,38,0.25)] sm:px-7 sm:py-8 ${className}`}
    >
      <span
        aria-hidden
        className={`absolute inset-x-5 top-0 h-0.5 rounded-full ${
          toneName === "warn"
            ? "bg-gradient-to-r from-[#b4530a] to-transparent"
            : toneName === "ok"
              ? "bg-gradient-to-r from-[#1b4d2e] to-transparent"
              : "bg-gradient-to-r from-[#0e4a3c] to-transparent"
        } opacity-60`}
      />
      {children}
    </section>
  );
}

export function GenTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className={`font-display text-lg font-semibold leading-snug tracking-[-0.02em] sm:text-[1.35rem] ${tone.ink}`}>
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

export function GenDivider() {
  return (
    <hr
      aria-hidden
      className="my-5 h-0.5 rounded-full border-0 bg-gradient-to-r from-[#dccfb2] via-[#dccfb2] to-transparent"
    />
  );
}

export function PlacePicture({
  query,
  label,
}: {
  query: string;
  label?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`mt-5 flex min-h-[2.75rem] w-full flex-col items-start rounded-xl border border-[#dccfb2] bg-[#f1ecdf] px-4 py-3 text-left text-base font-semibold ${tone.ink}`}
      >
        {t.cards.showMap}
        {label ? <span className={`mt-1 text-sm font-normal ${tone.mute}`}>{label}</span> : null}
      </button>
    );
  }
  return (
    <figure className="mt-5 overflow-hidden rounded-xl border border-[#dccfb2] bg-[#f1ecdf]">
      <div className="aspect-[16/9] w-full">
        <iframe
          title={label || query}
          src={src}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <figcaption className={`flex items-center justify-between gap-3 border-t border-[#dccfb2] px-4 py-3 text-sm ${tone.mute}`}>
        <span>{label || query}</span>
        <button type="button" onClick={() => setOpen(false)} className={`font-semibold underline underline-offset-4 ${tone.ink}`}>
          {t.cards.hideMap}
        </button>
      </figcaption>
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
  const { t } = useI18n();
  return (
    <details
      open={open}
      className="group mt-5 rounded-xl border border-[#dccfb2] bg-[#faf7ef] px-4 py-3 open:pb-4"
    >
      <summary className={`touch-target min-h-[2.75rem] cursor-pointer list-none text-base font-semibold ${tone.ink} marker:content-none [&::-webkit-details-marker]:hidden`}>
        <span className="inline-flex w-full items-center justify-between gap-3">
          {summary}
          <span className={`text-sm font-medium ${tone.mute} transition group-open:hidden`}>{t.cards.show}</span>
          <span className={`hidden text-sm font-medium ${tone.mute} group-open:inline`}>{t.cards.hide}</span>
        </span>
      </summary>
      <div className="mt-4 space-y-4 border-t border-[#dccfb2] pt-4">{children}</div>
    </details>
  );
}
