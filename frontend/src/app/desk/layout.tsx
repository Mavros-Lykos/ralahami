import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ask Ralahami",
  description: "The civic desk. Ask about a Sri Lankan government errand before you travel.",
};

export default function DeskLayout({ children }: { children: ReactNode }) {
  return children;
}
