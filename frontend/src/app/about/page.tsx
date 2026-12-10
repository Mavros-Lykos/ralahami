import type { Metadata } from "next";
import { WhyPageView } from "@/components/site/LocalizedPages";

export const metadata: Metadata = { title: "Why this exists" };

export default function AboutPage() {
  return <WhyPageView />;
}
