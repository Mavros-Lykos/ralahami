import type { Metadata } from "next";
import { HowPageView } from "@/components/site/LocalizedPages";

export const metadata: Metadata = { title: "How it works" };

export default function HowItWorksPage() {
  return <HowPageView />;
}
