"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a8d5c4]">{title}</p>
      <ul className="mt-2.5 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm font-medium leading-snug text-[#e7f6f0] underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const { t } = useI18n();

  const learn = [
    { href: "/how-it-works", label: t.footer.how },
    { href: "/about", label: t.footer.about },
  ];
  const use = [
    { href: "/desk", label: t.footer.ask },
    { href: "/transparency", label: t.footer.radar },
    { href: "/feedback", label: t.footer.guides },
  ];
  const legal = [
    { href: "/privacy", label: t.footer.privacy },
    { href: "/terms", label: t.footer.terms },
    { href: "/accessibility", label: t.footer.access },
  ];

  return (
    <footer className="mt-auto border-t border-[#1f6a58] bg-[#0e4a3c] text-[#e7f6f0]">
      <div className="site-main flex max-w-5xl flex-col gap-10 py-10 footer-safe">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <p className="text-sm font-semibold text-white">Ralahami · රාළහාමි · ராளஹாமி</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#c9e6db]">{t.footer.blurb}</p>
            <p className="mt-4 text-[11px] text-[#a8d5c4]">{t.footer.updated}</p>
          </div>
          <FooterLinkGroup title={t.footer.groupLearn} links={learn} />
          <FooterLinkGroup title={t.footer.groupUse} links={use} />
          <FooterLinkGroup title={t.footer.groupLegal} links={legal} />
        </div>
      </div>
    </footer>
  );
}