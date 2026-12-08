"use client";

import React from "react";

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
            <a key={key} href={link[2]} target="_blank" rel="noreferrer" className="underline">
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

export function DeskCompose() {
  return (
    <div className="inline-flex items-center gap-1 rounded-2xl rounded-tl-md bg-white px-4 py-3">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A8A29E]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A8A29E] [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A8A29E] [animation-delay:300ms]" />
      <span className="sr-only">Ralahami is writing</span>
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
  return (
    <div className="max-w-[40rem] rounded-2xl rounded-tl-md bg-white px-5 py-4 text-base leading-8 text-[#143028]">
      <InkText text={text} />
      {writing ? <span className="ink-caret" aria-hidden /> : null}
    </div>
  );
}

export function CitizenNote({ text }: { text: string }) {
  return (
    <div className="max-w-[75%] rounded-2xl rounded-br-md bg-[#0e4a3c] px-5 py-4 text-base leading-8 text-white">
      {text}
    </div>
  );
}
