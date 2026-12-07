"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LanguageCode } from "@/lib/genui-schemas";
import {
  BadgeCheck,
  BookmarkCheck,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

interface CivicHeaderProps {
  language?: LanguageCode;
  onLanguageChange?: (lang: LanguageCode) => void;
  savedPassesCount?: number;
  onTogglePassesDrawer?: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Ask Ralahami", icon: MessageSquare },
  { href: "/feedback", label: "Feedback & Validated Guides", icon: BadgeCheck },
  { href: "/transparency", label: "Broken Gov Radar", icon: ShieldAlert },
  { href: "/admin", label: "Moderator", icon: ShieldCheck },
] as const;

export function CivicHeader({
  language,
  onLanguageChange,
  savedPassesCount,
  onTogglePassesDrawer,
}: CivicHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DEC9]/90 bg-[#FBF7F0]/90 backdrop-blur-md shadow-[0_1px_12px_rgba(28,25,23,0.04)]">
      <div className="mx-auto max-w-5xl px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="group flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05, rotate: -2 }}
              whileTap={{ scale: 0.96 }}
              className="relative"
            >
              <img
                src="/ralahami/ralahami-logo.jpg"
                alt="Ralahami Logo"
                className="h-11 w-11 rounded-2xl border border-[#0F3D3E]/20 object-cover shadow-xs"
              />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#FBF7F0] bg-[#15803D]" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-[#0F3D3E] group-hover:text-[#0B2D2E] transition-colors">
                  Ralahami
                </h1>
                <span className="rounded-full bg-[#D97706]/15 border border-[#D97706]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                  Sri Lanka Civic Companion
                </span>
              </div>
              <p className="text-xs text-[#57534E]">
                No more wasted trips · රස්තියාදු නැති පුරවැසි සේවය
              </p>
            </div>
          </Link>

          {(onLanguageChange || onTogglePassesDrawer) && (
            <div className="flex flex-wrap items-center gap-2">
              {language && onLanguageChange && (
                <div className="inline-flex rounded-xl border border-[#D6CFC0] bg-white p-0.5 text-xs font-semibold shadow-2xs">
                  {(
                    [
                      { code: "en", label: "EN" },
                      { code: "si", label: "සිංහල" },
                      { code: "ta", label: "தமிழ்" },
                    ] as const
                  ).map((item) => {
                    const active = language === item.code;
                    return (
                      <button
                        key={item.code}
                        onClick={() => onLanguageChange(item.code)}
                        className={`relative rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
                          active
                            ? "text-white"
                            : "text-[#57534E] hover:text-[#1C1917]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="lang-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#0F3D3E]"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {onTogglePassesDrawer && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onTogglePassesDrawer}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6CFC0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917] shadow-2xs hover:bg-[#F3ECE0] transition-colors cursor-pointer"
                >
                  <BookmarkCheck className="w-3.5 h-3.5 text-[#15803D]" />
                  Offline Passes ({savedPassesCount ?? 0})
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* Shared-Layout Animated Workspace Navigation Tabs */}
        <nav className="flex flex-wrap items-center gap-1.5 border-t border-[#EFE7D6] pt-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "text-white"
                    : "text-[#44403C] hover:bg-[#EFE7D6]/70 hover:text-[#1C1917]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="civic-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[#0F3D3E] shadow-xs"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
