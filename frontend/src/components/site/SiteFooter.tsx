"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export function SiteFooter() {
  const { t } = useI18n();
  const links = [
    { href: "/about", label: t.footer.about },
    { href: "/privacy", label: t.footer.privacy },
    { href: "/terms", label: t.footer.terms },
    { href: "/accessibility", label: t.footer.access },
    { href: "/desk", label: t.footer.ask },
    { href: "/transparency", label: t.footer.radar },
    { href: "/feedback", label: t.footer.guides },
  ];
  return (
    <footer className="mt-auto border-t border-[#1f6a58] bg-[#0e4a3c] text-[#e7f6f0]">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white">Ralahami · රාළහාමි · ராளஹாமி</p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#c9e6db]">
              {t.footer.blurb}
            </p>
          </div>
          <p className="text-[11px] text-[#c9e6db]">{t.footer.updated}</p>
        </div>
        <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Site">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-semibold text-[#e7f6f0] hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
