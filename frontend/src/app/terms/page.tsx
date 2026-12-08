import type { Metadata } from "next";
import { TermsPageView } from "@/components/site/LocalizedPages";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return <TermsPageView />;
}
