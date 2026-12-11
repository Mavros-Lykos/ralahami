import type { RalahamiState } from "@/lib/genui-schemas";

export type DeskOffice = {
  serviceId?: string;
  branchId?: string;
};

export type DeskTurn = {
  id: string;
  role: "user" | "ralahami";
  text: string;
  widgets: unknown[];
  citations: { title: string; url: string }[];
  guardrailNotice?: string;
};

export type DeskThreadSnapshot = {
  version: 1;
  turns: DeskTurn[];
  office: DeskOffice;
  ralahamiState: RalahamiState;
  ralahamiCaption?: string;
};

const STORAGE_KEY = "ralahami-desk-thread";
const MAX_TURNS = 40;

function isDeskTurn(value: unknown): value is DeskTurn {
  if (!value || typeof value !== "object") return false;
  const turn = value as DeskTurn;
  return (
    typeof turn.id === "string" &&
    (turn.role === "user" || turn.role === "ralahami") &&
    typeof turn.text === "string" &&
    Array.isArray(turn.widgets) &&
    Array.isArray(turn.citations)
  );
}

export function readDeskThread(): DeskThreadSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DeskThreadSnapshot;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.turns)) return null;
    const turns = parsed.turns.filter(isDeskTurn).slice(-MAX_TURNS);
    const office =
      parsed.office && typeof parsed.office === "object" ? parsed.office : {};
    const states: RalahamiState[] = [
      "idle",
      "listening",
      "thinking",
      "reading_doc",
      "alert",
      "ready",
    ];
    const ralahamiState = states.includes(parsed.ralahamiState)
      ? parsed.ralahamiState
      : "idle";
    return {
      version: 1,
      turns,
      office: {
        serviceId:
          typeof office.serviceId === "string" ? office.serviceId : undefined,
        branchId:
          typeof office.branchId === "string" ? office.branchId : undefined,
      },
      ralahamiState,
      ralahamiCaption:
        typeof parsed.ralahamiCaption === "string"
          ? parsed.ralahamiCaption
          : undefined,
    };
  } catch {
    return null;
  }
}

export function writeDeskThread(snapshot: Omit<DeskThreadSnapshot, "version">): void {
  if (typeof window === "undefined") return;
  try {
    const payload: DeskThreadSnapshot = {
      version: 1,
      turns: snapshot.turns.slice(-MAX_TURNS),
      office: snapshot.office,
      ralahamiState: snapshot.ralahamiState,
      ralahamiCaption: snapshot.ralahamiCaption,
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Quota or private mode — keep the live thread only.
  }
}

export function clearDeskThread(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
