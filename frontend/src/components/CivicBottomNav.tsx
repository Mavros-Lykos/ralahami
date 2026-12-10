"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Home, Radar, BookOpen } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const TABS = [
  { href: "/", key: "home" as const, Icon: Home },
  { href: "/desk", key: "ask" as const, Icon: MessageCircle },
  { href: "/transparency", key: "radar" as const, Icon: Radar },
  { href: "/feedback", key: "guides" as const, Icon: BookOpen },
] as const;

/** Thumb-reachable nav on phones; hidden on /desk (composer owns the bottom). */
export function CivicBottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  if (pathname === "/desk") return null;

  return (
    <nav
      aria-label="Main"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#1f6a58] bg-[#0c3e33]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto flex max-w-lg">
        {TABS.map(({ href, key, Icon }) => {
          const active = pathname === href;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={`flex min-h-[3.25rem] flex-col items-center justify-center gap-0.5 px-2 text-[10px] font-semibold leading-tight transition ${
                  active ? "text-white" : "text-[#a8d5c4]"
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? "text-[#ffd9a8]" : ""}`} aria-hidden />
                {t.nav[key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}