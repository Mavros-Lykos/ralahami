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

  return (
    <header className="z-30 shrink-0 bg-[#0e4a3c] text-[#f3faf6]">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-base font-semibold text-white">
          Ralahami
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          {NAV.map(({ href, key }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={active ? "text-white underline underline-offset-4" : "text-[#d7efe6] hover:text-white"}
              >
                {t.nav[key]}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <DisplayMenu />
          <div className="flex gap-1 text-xs">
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
                className={
                  language === item.code
                    ? "px-1.5 text-white underline underline-offset-4"
                    : "px-1.5 text-[#d7efe6]"
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          {onTogglePassesDrawer && (
            <button
              type="button"
              onClick={onTogglePassesDrawer}
              className="text-xs text-[#d7efe6] underline underline-offset-4"
            >
              Passes ({savedPassesCount ?? 0})
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
