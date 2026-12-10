"use client";

import React from "react";
import { useI18n } from "@/lib/i18n";
import { SpeakButton } from "@/components/SpeakButton";
import { shortSpokenAnswer } from "@/lib/speak";

function InlineBits({ text, lineKey }: { text: string; lineKey: number }) {
  const bits = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {bits.map((bit, index) => {
        const key = `${lineKey}-${index}`;
        if (bit.startsWith("**") && bit.endsWith("**") && bit.length > 4) {
          return <strong key={key}>{bit.slice(2, -2)}</strong>;
        }
        const link = bit.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          return (
            <a key={key} href={link[2]} target="_blank" rel="noreferrer" className="underline decoration-[#b4530a] decoration-2 underline-offset-4">
              {link[1]}
            </a>
          );
        }
        return <span key={key}>{bit}</span>;
      })}
    </>
  );
}

function InkText({ text }: { text: string }) {
  const lines = text
    .replace(/\s+\*\s+/g, "\n")
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s*/, "").trim())
    .filter(Boolean);
  return (
    <div className="space-y-2">
      {lines.map((line, index) => (
        <p key={index}>
          <InlineBits text={line} lineKey={index} />
        </p>
      ))}
    </div>
  );
}

/** Three dots that behave like a pen being dipped, not a spinner. */
export function DeskCompose() {
  const { t } = useI18n();
  return (
    <div className="paper-reply inline-flex items-center gap-3 px-4 py-3.5">
      <span className="flex items-center gap-1.5" aria-hidden>
        <span className="pen-dot" />
        <span className="pen-dot" style={{ animationDelay: "0.25s" }} />
        <span className="pen-dot" style={{ animationDelay: "0.5s" }} />
      </span>
      <span className="text-sm font-medium text-[#3d5a50]">{t.desk.writing}</span>
      <span className="sr-only">{t.desk.writing}</span>
    </div>
  );
}

export function PaperReply({
  text,
  writing,
}: {
  text: string;
  writing: boolean;
}) {
  const { language } = useI18n();
  return (
    <div className="paper-reply reveal w-full max-w-[40rem]">
      <InkText text={text} />
      {writing ? <span className="ink-caret" aria-hidden /> : null}
      {!writing && text.trim() ? (
        <div className="mt-3">
          <SpeakButton text={shortSpokenAnswer(text)} language={language} />
        </div>
      ) : null}
    </div>
  );
}

export function CitizenNote({ text }: { text: string }) {
  return (
    <div className="citizen-note reveal max-w-[min(88%,22rem)] px-4 py-3.5 text-[1.0625rem] leading-8 text-[#f3faf6] sm:max-w-[75%] sm:px-5 sm:py-4 sm:text-base">
      {text}
    </div>
  );
}
