"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageCode } from "@/lib/genui-schemas";
import {
  BadgeCheck,
  BookmarkCheck,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";

interface CivicHeaderProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  savedPassesCount: number;
  onTogglePassesDrawer: () => void;
}

export function CivicHeader({
  language,
  onLanguageChange,
  savedPassesCount,
  onTogglePassesDrawer,
}: CivicHeaderProps) {
  const pathname = usePathname();

  const navTab = (href: string, label: string, icon: React.ReactNode) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
          active
            ? "bg-[#0F3D3E] text-white shadow-xs"
            : "text-[#44403C] hover:bg-[#EFE7D6]"
        }`}
      >
        {icon}
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DEC9] bg-[#FBF7F0]/95 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/ralahami/ralahami-logo.jpg"
              alt="Ralahami Logo"
              className="h-11 w-11 rounded-2xl border border-[#0F3D3E]/20 object-cover shadow-xs"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-[#0F3D3E]">
                  Ralahami
                </h1>
                <span className="rounded-full bg-[#D97706]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                  Sri Lanka Civic Companion
                </span>
              </div>
              <p className="text-xs text-[#57534E]">
                No more wasted trips · රස්තියාදු නැති පුරවැසි සේවය
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#D6CFC0] bg-white p-0.5 text-xs font-semibold">
              {(
                [
                  { code: "en", label: "EN" },
                  { code: "si", label: "සිංහල" },
                  { code: "ta", label: "தமிழ்" },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  onClick={() => onLanguageChange(item.code)}
                  className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                    language === item.code
                      ? "bg-[#0F3D3E] text-white"
                      : "text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              onClick={onTogglePassesDrawer}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6CFC0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#F3ECE0] cursor-pointer"
            >
              <BookmarkCheck className="w-3.5 h-3.5 text-[#15803D]" />
              Offline Passes ({savedPassesCount})
            </button>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <nav className="flex flex-wrap items-center gap-1.5 border-t border-[#EFE7D6] pt-2">
          {navTab("/", "Ask Ralahami", <MessageSquare className="w-3.5 h-3.5" />)}
          {navTab(
            "/feedback",
            "Feedback & Validated Guides",
            <BadgeCheck className="w-3.5 h-3.5" />
          )}
          {navTab(
            "/transparency",
            "Broken Gov Radar",
            <ShieldAlert className="w-3.5 h-3.5" />
          )}
        </nav>
      </div>
    </header>
  );
}
