import type { Metadata } from "next";
import { AccessPageView } from "@/components/site/LocalizedPages";

export const metadata: Metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return <AccessPageView />;
}