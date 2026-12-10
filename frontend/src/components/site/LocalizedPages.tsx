"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { PageFrame } from "@/components/site/PageFrame";
import { useI18n } from "@/lib/i18n";
import { PAGE_PORTRAITS } from "@/lib/ralahami-persona";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function HomeExploreCard({
  href,
  image,
  kicker,
  title,
  teaser,
  cta,
}: {
  href: string;
  image: string;
  kicker: string;
  title: string;
  teaser: string;
  cta: string;
}) {
  return (
    <Link
      href={href}
      className="group grid overflow-hidden rounded-2xl border border-[#dccfb2] bg-[#fffdf7] shadow-[0_4px_24px_-16px_rgba(19,44,38,0.3)] transition hover:-translate-y-0.5 hover:border-[#0e4a3c] sm:grid-cols-[10.5rem_1fr]"
    >
      <div className="relative aspect-[16/10] sm:aspect-auto sm:min-h-[11.5rem]">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <span
          className="absolute inset-0 bg-gradient-to-t from-[#0c3e33]/55 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-[#fffdf7]/20"
          aria-hidden
        />
      </div>
      <div className="flex flex-col justify-center p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b4530a]">{kicker}</p>
        <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug tracking-[-0.01em] text-[#132c26]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#3d5a50]">{teaser}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e4a3c]">
          {cta}
          <span aria-hidden className="transition group-hover:translate-x-0.5">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

export function HomePageView() {
  const { t } = useI18n();
  const heroRef = useRef<HTMLElement>(null);
  const asksRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ mx: 0, my: 0 });
  const rafRef = useRef<number | null>(null);
  const [portraitOffset, setPortraitOffset] = useState({ y: 0, mx: 0, my: 0 });

  const measurePortrait = useCallback(() => {
    const hero = heroRef.current;
    const asks = asksRef.current;
    const portrait = portraitRef.current;
    if (!hero || !asks || !portrait) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const heroRect = hero.getBoundingClientRect();
    const asksRect = asks.getBoundingClientRect();
    const portraitH = portrait.offsetHeight;

    const scrollY = window.scrollY;
    const heroTop = scrollY + heroRect.top;
    const asksAnchor = scrollY + asksRect.top + asksRect.height * 0.4;

    const range = Math.max(asksAnchor - heroTop - portraitH * 0.15, 1);
    const progress = clamp((scrollY - heroTop + 64) / range, 0, 1);
    const y = progress * (asksAnchor - heroTop - portraitH * 0.2);

    setPortraitOffset({
      y,
      mx: reduced ? 0 : mouseRef.current.mx,
      my: reduced ? 0 : mouseRef.current.my,
    });
  }, []);

  useEffect(() => {
    const schedule = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        measurePortrait();
      });
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [measurePortrait]);

  const onHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = heroRef.current;
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseRef.current = { mx: nx * 18, my: ny * 14 };
    measurePortrait();
  };

  const onHeroMouseLeave = () => {
    mouseRef.current = { mx: 0, my: 0 };
    measurePortrait();
  };

  return (
    <PageFrame narrow>
      <article
        ref={heroRef}
        className="relative py-6 sm:py-14"
        onMouseMove={onHeroMouseMove}
        onMouseLeave={onHeroMouseLeave}
      >
        <div
          ref={portraitRef}
          className="home-hero-portrait portrait-stage is-idle pointer-events-none absolute z-20 left-1/2 w-44 sm:left-0 sm:w-52"
          style={{
            top: 0,
            ["--home-portrait-x" as string]: `${portraitOffset.mx}px`,
            ["--home-portrait-y" as string]: `${portraitOffset.y + portraitOffset.my}px`,
          }}
          aria-hidden
        >
          <div
            className="absolute -inset-3 rotate-[-2deg] rounded-[2rem] border border-[#dccfb2] bg-[#fffdf7] shadow-[0_24px_48px_-28px_rgba(19,44,38,0.5)]"
            aria-hidden
          />
          <img
            src={PAGE_PORTRAITS.home}
            alt=""
            onLoad={measurePortrait}
            className="relative h-44 w-44 rounded-[1.75rem] border-4 border-white object-cover shadow-inner sm:h-52 sm:w-52"
          />
          <span className="steam" />
          <span className="steam s2" />
          <span className="steam s3" />
        </div>

        <div className="stagger relative min-w-0 pt-[11.5rem] sm:pl-56 sm:pt-0">
          <p className="font-display text-sm font-semibold text-[#0e4a3c]">{t.home.brand}</p>
          <h1 className="mt-1 font-display text-4xl font-semibold leading-tight tracking-[-0.02em] text-[#132c26] sm:text-[2.75rem]">
            {t.home.tagline}
          </h1>
          <p className="mt-4 text-lg leading-8 text-[#3d5a50]">{t.home.p}</p>
          <p className="mt-3 text-base font-semibold text-[#0e4a3c]">{t.home.save}</p>

          <ul className="mt-6 space-y-2.5 text-base leading-7 text-[#3d5a50]">
            {t.home.bullets.map((line) => (
              <li key={line} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b4530a]" aria-hidden />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <Link
              href="/desk"
              className="group inline-flex items-center gap-2 rounded-xl bg-[#0e4a3c] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(10,53,44,0.6)] transition hover:bg-[#0a352c] hover:-translate-y-0.5"
            >
              {t.home.cta}
              <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
            </Link>
          </div>

          <p className="mt-4 text-sm leading-6 text-[#6b857a]">{t.home.note}</p>

          <section ref={asksRef} className="mt-10 border-t border-[#dccfb2] pt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[#6b857a]">{t.home.list}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {t.home.asks.map((item) => (
                <li key={item}>
                  <Link
                    href="/desk"
                    className="inline-block rounded-full border border-[#dccfb2] bg-[#fffdf7] px-3 py-1.5 text-sm text-[#132c26] transition hover:border-[#0e4a3c]"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </article>

      <section className="mt-14 border-t border-[#dccfb2] pt-10 sm:mt-16 sm:pt-12" aria-labelledby="home-explore-heading">
        <h2 id="home-explore-heading" className="font-display text-xl font-semibold tracking-[-0.02em] text-[#132c26] sm:text-2xl">
          {t.home.exploreHeading}
        </h2>
        <div className="mt-6 grid gap-5 sm:gap-6">
          <HomeExploreCard
            href="/how-it-works"
            image={PAGE_PORTRAITS.howItWorks}
            kicker={t.how.kicker}
            title={t.home.howLink}
            teaser={t.home.howTeaser}
            cta={t.home.exploreCta}
          />
          <HomeExploreCard
            href="/about"
            image={PAGE_PORTRAITS.whyExists}
            kicker={t.why.kicker}
            title={t.home.whyLink}
            teaser={t.home.whyTeaser}
            cta={t.home.exploreCta}
          />
        </div>
      </section>

      <p className="mt-10 text-xs leading-5 text-[#6b857a]">{t.home.disclaimer}</p>
    </PageFrame>
  );
}

export function HowPageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <div className="flex items-start gap-4 sm:gap-6">
        <img
          src={PAGE_PORTRAITS.howItWorks}
          alt=""
          className="h-20 w-20 shrink-0 rounded-2xl border-2 border-white object-cover shadow-sm sm:h-28 sm:w-28"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b4530a]">{t.how.kicker}</p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[#132c26] sm:text-3xl md:text-4xl">{t.how.h1}</h1>
          <p className="mt-4 max-w-[42ch] text-base leading-7 text-[#3d5a50] sm:text-lg sm:leading-8">{t.how.intro}</p>
        </div>
      </div>
      <ol className="mt-10 space-y-5">
        {t.how.steps.map((step, i) => (
          <li key={step.h} className="flex flex-col gap-3 rounded-xl border border-[#dccfb2] bg-[#fffdf7] p-4 sm:flex-row sm:gap-4 sm:p-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0e4a3c] font-display text-sm font-semibold text-white">
              {i + 1}
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#132c26]">{step.h}</h2>
              <p className="mt-1.5 text-base leading-7 text-[#3d5a50]">{step.p}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-10">
        <Link
          href="/desk"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0e4a3c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0a352c]"
        >
          {t.how.cta}
          <span aria-hidden>→</span>
        </Link>
      </p>
    </PageFrame>
  );
}

export function WhyPageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <div className="flex items-start gap-4 sm:gap-6">
        <img
          src={PAGE_PORTRAITS.whyExists}
          alt=""
          className="h-20 w-20 shrink-0 rounded-2xl border-2 border-white object-cover shadow-sm sm:h-28 sm:w-28"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b4530a]">{t.why.kicker}</p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[#132c26] sm:text-3xl md:text-4xl">{t.why.h1}</h1>
        </div>
      </div>
      <div className="mt-8 space-y-5">
        {t.why.story.map((paragraph) => (
          <p key={paragraph.slice(0, 24)} className="text-base leading-7 text-[#3d5a50] sm:text-lg sm:leading-8">
            {paragraph}
          </p>
        ))}
      </div>
      <div className="mt-10 space-y-4 border-t border-[#dccfb2] pt-8">
        {t.why.learn.map((item) => (
          <div key={item.h} className="rounded-xl border border-[#e8c97a] bg-[#fdf3e3] px-5 py-4">
            <h2 className="font-display text-base font-semibold text-[#7c2d12]">{item.h}</h2>
            <p className="mt-1 text-sm leading-6 text-[#7c2d12]">{item.p}</p>
          </div>
        ))}
      </div>
      <p className="mt-10">
        <Link href="/desk" className="font-semibold text-[#0e4a3c] underline decoration-[#b4530a] decoration-2 underline-offset-4">
          {t.nav.ask} →
        </Link>
      </p>
    </PageFrame>
  );
}

export function PrivacyPageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#132c26] sm:text-3xl">{t.privacy.h1}</h1>
      <p className="mt-3 text-xs text-[#6b857a]">{t.privacy.date}</p>
      <div className="mt-6 space-y-4 text-base leading-8 text-[#3d5a50]">
        {t.privacy.sections.map((section) => (
          <section key={section.h}>
            <h2 className="font-display text-lg font-semibold text-[#132c26]">{section.h}</h2>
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
      <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#132c26] sm:text-3xl">{t.terms.h1}</h1>
      <p className="mt-3 text-xs text-[#6b857a]">{t.terms.date}</p>
      <div className="mt-6 space-y-4 text-base leading-8 text-[#3d5a50]">
        {t.terms.sections.map((section) => (
          <section key={section.h}>
            <h2 className="font-display text-lg font-semibold text-[#132c26]">{section.h}</h2>
            <p className="mt-1">{section.p}</p>
          </section>
        ))}
        <p>
          <Link href="/privacy" className="font-semibold text-[#0e4a3c] underline">{t.footer.privacy}</Link>
        </p>
      </div>
    </PageFrame>
  );
}

export function AccessPageView() {
  const { t } = useI18n();
  return (
    <PageFrame narrow>
      <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#132c26] sm:text-3xl">{t.access.h1}</h1>
      <div className="mt-6 space-y-4 text-base leading-8 text-[#3d5a50]">
        {t.access.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          <Link href="/feedback" className="font-semibold text-[#0e4a3c] underline">{t.nav.guides}</Link>
        </p>
      </div>
    </PageFrame>
  );
}