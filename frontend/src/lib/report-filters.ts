/** Hashtag categories for change reports (Guides) and Radar citizen flags. */

export const CHANGE_REPORT_TAGS = [
  { id: "inconsistency", hash: "#inconsistency" },
  { id: "outdated_rule", hash: "#outdated" },
  { id: "suspicious_info", hash: "#suspicious" },
  { id: "needs_change", hash: "#needs-change" },
] as const;

export const RADAR_FLAG_TAGS = [
  { id: "dead_phone", hash: "#dead-phone" },
  { id: "wrong_hotline_info", hash: "#hotline" },
  { id: "broken_link", hash: "#broken-link" },
  { id: "hidden_qr", hash: "#hidden-qr" },
  { id: "carrier_locked", hash: "#carrier" },
] as const;

export type ChangeReportTagId = (typeof CHANGE_REPORT_TAGS)[number]["id"];
export type RadarFlagTagId = (typeof RADAR_FLAG_TAGS)[number]["id"];

function resolveHashTag<
  T extends { id: string; hash: string },
>(input: string, tags: readonly T[]): { tag: string | null; text: string } {
  const trimmed = input.trim();
  if (!trimmed.startsWith("#")) {
    return { tag: null, text: trimmed };
  }
  const slug = trimmed.slice(1).toLowerCase();
  const normalized = slug.replace(/-/g, "_");
  const match = tags.find(
    (t) =>
      t.hash.toLowerCase() === `#${slug}` ||
      t.id === normalized ||
      t.hash.slice(1).replace(/-/g, "_") === normalized
  );
  if (match) {
    return { tag: match.id, text: "" };
  }
  return { tag: null, text: slug.replace(/_/g, " ") };
}

export function changeReportSearchParams(search: string, activeTag: string | null) {
  const parsed = resolveHashTag(search, CHANGE_REPORT_TAGS);
  const params = new URLSearchParams();
  const type = parsed.tag ?? activeTag;
  if (type) params.set("report_type", type);
  if (parsed.text) params.set("q", parsed.text);
  return params;
}

export function radarFlagSearchParams(search: string, activeTag: string | null) {
  const parsed = resolveHashTag(search, RADAR_FLAG_TAGS);
  const params = new URLSearchParams();
  const type = parsed.tag ?? activeTag;
  if (type) params.set("issue_type", type);
  if (parsed.text) params.set("q", parsed.text);
  return params;
}