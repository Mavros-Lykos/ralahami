"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageCode } from "@/lib/genui-schemas";
import { useI18n } from "@/lib/i18n";
import { DisplayMenu } from "@/components/site/DisplayMenu";

interface CivicHeaderProps {
  language?: LanguageCode;
  onLanguageChange?: (lang: LanguageCode) => void;
  savedPassesCount?: number;
  onTogglePassesDrawer?: () => void;
}

const NAV = [
  { href: "/", key: "home" },
  { href: "/desk", key: "ask" },
  { href: "/transparency", key: "radar" },
  { href: "/feedback", key: "guides" },
] as const;

export function CivicHeader({
  onLanguageChange,
  savedPassesCount,
  onTogglePassesDrawer,
}: CivicHeaderProps) {
  const pathname = usePathname();
  const { language, setLanguage, t } = useI18n();
  const changeLanguage = onLanguageChange ?? setLanguage;
  const mobileNavInHeader = pathname === "/desk";

  return (
    <header className="header-safe z-30 shrink-0 border-b border-[#0a352c] bg-gradient-to-b from-[#0f4a3c] to-[#0c3e33] text-[#f3faf6] shadow-[0_2px_12px_-4px_rgba(10,53,44,0.5)]">
      <div className="site-main max-w-3xl pb-2 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <Link
            href="/"
            className="min-w-0 font-display text-base font-semibold tracking-[-0.01em] text-white sm:text-lg"
          >
            Ralahami
            <span className="ml-1.5 hidden text-xs font-normal text-[#a8d5c4] md:inline">
              රාළහාමි · ராளஹாமி
            </span>
          </Link>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-1 sm:gap-1.5">
            {onTogglePassesDrawer && (
              <button
                type="button"
                onClick={onTogglePassesDrawer}
                className="touch-target rounded-lg px-2 text-xs font-semibold text-[#c9e6db] transition hover:bg-white/5 hover:text-white"
                aria-label={`Passes ${savedPassesCount ?? 0}`}
              >
                <span className="sm:hidden">{savedPassesCount ?? 0}</span>
                <span className="hidden sm:inline">Passes ({savedPassesCount ?? 0})</span>
              </button>
            )}
            <DisplayMenu />
            <div className="flex items-center gap-0.5 rounded-full border border-white/15 p-0.5 text-xs">
              {(
                [
                  { code: "en", label: "EN" },
                  { code: "si", label: "සිං" },
                  { code: "ta", label: "த" },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => changeLanguage(item.code)}
                  aria-pressed={language === item.code}
                  className={`touch-target-sm rounded-full px-2.5 transition ${
                    language === item.code
                      ? "bg-white font-semibold text-[#0c3e33]"
                      : "text-[#c9e6db] hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <nav
          aria-label="Site"
          className={`nav-scroll mt-2 gap-1 overflow-x-auto pb-1 text-sm md:flex md:flex-wrap md:overflow-visible ${
            mobileNavInHeader ? "flex" : "hidden"
          }`}
        >
          {NAV.map(({ href, key }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`touch-target shrink-0 rounded-lg px-3 transition ${
                  active
                    ? "bg-white/10 font-semibold text-white"
                    : "text-[#c9e6db] hover:bg-white/5 hover:text-white"
                }`}
              >
                {t.nav[key]}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}