import type { LanguageCode } from "@/lib/genui-schemas";

type GuideCopy = {
  reportsStatusOpen: string;
  reportsStatusReview: string;
  reportsStatusFixed: string;
  reportsStatusOther: string;
};

export function reportStatusLabel(status: string, guides: GuideCopy): string {
  const s = status.toLowerCase();
  if (s === "open") return guides.reportsStatusOpen;
  if (s === "under_review") return guides.reportsStatusReview;
  if (s === "fixed" || s === "resolved" || s === "updated") return guides.reportsStatusFixed;
  return guides.reportsStatusOther;
}

export function reportStatusTone(status: string): string {
  const s = status.toLowerCase();
  if (s === "open") return "bg-[#FFF7ED] text-[#7c2d12] border-[#e8c97a]";
  if (s === "under_review") return "bg-[#eff6ff] text-[#1e40af] border-[#bfdbfe]";
  if (s === "fixed" || s === "resolved" || s === "updated") return "bg-[#F0FDF4] text-[#14532D] border-[#BBF7D0]";
  return "bg-[#f1ecdf] text-[#3d5a50] border-[#dccfb2]";
}

export function reportPipelineStep(status: string): number {
  const s = status.toLowerCase();
  if (s === "fixed" || s === "resolved" || s === "updated") return 2;
  if (s === "under_review") return 1;
  if (s === "dismissed") return -1;
  return 0;
}

export type { LanguageCode };