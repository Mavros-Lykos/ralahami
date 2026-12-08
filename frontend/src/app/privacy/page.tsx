import type { Metadata } from "next";
import { PrivacyPageView } from "@/components/site/LocalizedPages";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return <PrivacyPageView />;
}
