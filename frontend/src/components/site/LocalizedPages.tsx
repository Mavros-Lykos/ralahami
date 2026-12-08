"use client";

import Link from "next/link";
import { PageFrame } from "@/components/site/PageFrame";
import { useI18n } from "@/lib/i18n";

export function HomePageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <article className="grid items-center gap-8 py-10 sm:grid-cols-[200px_1fr]">
        <img
          src="/ralahami/ralahami-idle.jpg"
          alt="Ralahami"
          className="h-52 w-full rounded-2xl object-cover sm:h-64"
        />
        <div>
          <h1 className="text-4xl font-semibold text-[#143028]">{t.home.h1}</h1>
          <p className="mt-3 max-w-[40ch] text-lg leading-7 text-[#245044]">{t.home.p}</p>
          <Link
            href="/desk"
            className="mt-6 inline-block rounded-xl bg-[#0e4a3c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#166354]"
          >
            {t.home.cta}
          </Link>
        </div>
      </article>
    </PageFrame>
  );
}

export function AboutPageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <h1 className="text-3xl font-semibold text-[#143028]">{t.about.h1}</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#44403C]">
        {t.about.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          <Link href="/desk" className="font-semibold text-[#0F3D3E] underline">{t.nav.ask}</Link>
        </p>
      </div>
    </PageFrame>
  );
}

export function PrivacyPageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <h1 className="text-3xl font-semibold text-[#143028]">{t.privacy.h1}</h1>
      <p className="mt-3 text-xs text-[#78716C]">{t.privacy.date}</p>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#44403C]">
        {t.privacy.sections.map((section) => (
          <section key={section.h}>
            <h2 className="text-lg font-semibold text-[#1C1917]">{section.h}</h2>
            <p className="mt-1">{section.p}</p>
          </section>
        ))}
      </div>
    </PageFrame>
  );
}

export function TermsPageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <h1 className="text-3xl font-semibold text-[#143028]">{t.terms.h1}</h1>
      <p className="mt-3 text-xs text-[#78716C]">{t.terms.date}</p>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#44403C]">
        {t.terms.sections.map((section) => (
          <section key={section.h}>
            <h2 className="text-lg font-semibold text-[#1C1917]">{section.h}</h2>
            <p className="mt-1">{section.p}</p>
          </section>
        ))}
        <p>
          <Link href="/privacy" className="font-semibold text-[#0F3D3E] underline">{t.footer.privacy}</Link>
        </p>
      </div>
    </PageFrame>
  );
}

export function AccessPageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <h1 className="text-3xl font-semibold text-[#143028]">{t.access.h1}</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#44403C]">
        {t.access.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          <Link href="/feedback" className="font-semibold text-[#0F3D3E] underline">{t.nav.guides}</Link>
        </p>
      </div>
    </PageFrame>
  );
}
