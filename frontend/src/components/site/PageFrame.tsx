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
    <div className="flex min-h-screen flex-col">
      <CivicHeader />
      <main id="main" className={`mx-auto w-full flex-1 px-4 py-10 ${narrow ? "max-w-3xl" : "max-w-5xl"}`}>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
