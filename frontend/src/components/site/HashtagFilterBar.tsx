"use client";

import React from "react";

export function HashtagFilterBar({
  tags,
  activeTag,
  onToggle,
}: {
  tags: readonly { id: string; hash: string }[];
  activeTag: string | null;
  onToggle: (id: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      {tags.map((tag) => {
        const on = activeTag === tag.id;
        return (
          <button
            key={tag.id}
            type="button"
            onClick={() => onToggle(on ? null : tag.id)}
            aria-pressed={on}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
              on
                ? "border-[#0e4a3c] bg-[#0e4a3c] text-white"
                : "border-[#dccfb2] bg-[#fffdf7] text-[#0e4a3c] hover:border-[#0e4a3c]"
            }`}
          >
            {tag.hash}
          </button>
        );
      })}
    </div>
  );
}