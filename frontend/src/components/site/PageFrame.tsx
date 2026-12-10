import type { ReactNode } from "react";
import { CivicHeader } from "@/components/CivicHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export function PageFrame({
  children,
  narrow = false,
}: {
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <div className="flex min-h-dvh min-w-0 flex-col overflow-x-hidden">
      <CivicHeader />
      <main
        id="main"
        className={`site-main flex-1 py-5 sm:py-10 page-bottom-safe ${narrow ? "max-w-3xl" : "max-w-5xl"}`}
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
