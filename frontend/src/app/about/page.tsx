import type { Metadata } from "next";
import { AboutPageView } from "@/components/site/LocalizedPages";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return <AboutPageView />;
}
