import { API_BASE } from "./api";

export const ADMIN_TOKEN_KEY = "ralahami-moderator-token";

export function readAdminToken(): string {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(ADMIN_TOKEN_KEY) || "";
}

export function writeAdminToken(token: string) {
  sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken() {
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);
}

export class AdminAuthError extends Error {
  constructor() {
    super("unsigned");
    this.name = "AdminAuthError";
  }
}

async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = readAdminToken();
  const headers = new Headers(init.headers);
  headers.set("X-Admin-Token", token);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (res.status === 401) {
    clearAdminToken();
    throw new AdminAuthError();
  }
  if (!res.ok) {
    let detail = `The desk returned ${res.status}.`;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") detail = body.detail;
    } catch {
      // keep fallback
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export interface AdminFlag {
  flag_id: string;
  service_id: string;
  department: string;
  issue_type: string;
  target_value: string;
  description: string;
  upvotes: number;
  status: string;
  created_at?: string;
}

export interface AdminReport {
  report_id: string;
  service_id: string;
  topic_title: string;
  report_type: string;
  details: string;
  suggested_change?: string | null;
  status: string;
  upvotes: number;
  created_at?: string;
  status_updated_at?: string | null;
  resolution_note?: string | null;
}

export interface AdminFileCard {
  service_id: string;
  title: string;
  category: string;
  summary: string;
  last_verified: string;
  source_urls: string[];
  branch_count: number;
  step_count: number;
}

export interface AdminHealthItem {
  service_id: string;
  label: string;
  url: string;
  status: string;
  http_code: number | null;
  latency_ms: number;
  note: string;
  checked_at: string;
}

export interface AdminModels {
  gemini_configured: boolean;
  skip_llm_for_catalog_defaults: boolean;
  tiers: { lite: string[]; fast: string[]; pro: string[] };
  active_cooldowns: Record<string, number>;
  cache_entries: number;
  stats: {
    llm_calls_total: number;
    zero_cost_skips: number;
    cache_hits: number;
    fallback_switches: number;
    input_tokens: number;
    output_tokens: number;
  };
  cache_scope?: string;
}

export interface AdminCatalogMisses {
  total_logged: number;
  window_days?: number | null;
  by_reason: Record<string, number>;
  top_queries: {
    query: string;
    count: number;
    last_seen?: string | null;
    reasons?: Record<string, number>;
  }[];
  recent: { at?: string; query: string; reason: string }[];
}

export interface AdminOverview {
  desk: { env: string; gemini_configured: boolean };
  flags: { total: number; open: number; items: AdminFlag[] };
  reports: { total: number; open: number; items: AdminReport[] };
  files: { total: number; items: AdminFileCard[] };
  health: AdminHealthItem[];
  models: AdminModels;
  catalog_misses?: AdminCatalogMisses;
}

export interface AdminWorkflow {
  service_id: string;
  title: string;
  category: string;
  summary: string;
  last_verified: string;
  source_urls: string[];
  keywords?: string[];
  branches: {
    branch_id: string;
    label: string;
    description: string;
    steps: { step_number: number; title: string; department: string; location: string }[];
    traps: { title: string }[];
  }[];
}

export interface AdminOperator {
  operator_id: string;
  username: string;
  display_name: string;
  role: "owner" | "moderator" | string;
  active: boolean;
  created_at: string;
  last_login_at: string | null;
}

export interface AdminSession {
  ok: boolean;
  env: string;
  gemini_configured: boolean;
  file_count: number;
  store: string;
  operator: AdminOperator;
}

export async function loginAdmin(username: string, password: string) {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (res.status === 401) {
    throw new AdminAuthError();
  }
  if (!res.ok) {
    let detail = `The desk returned ${res.status}.`;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") detail = body.detail;
    } catch {
      // keep fallback
    }
    throw new Error(detail);
  }
  return res.json() as Promise<{ token: string; operator: AdminOperator }>;
}

export function fetchAdminSession() {
  return adminRequest<AdminSession>("/api/admin/session");
}

export function logoutAdmin() {
  return adminRequest<{ ok: boolean }>("/api/admin/logout", { method: "POST" });
}

export function fetchOperators() {
  return adminRequest<{ items: AdminOperator[] }>("/api/admin/operators");
}

export function createOperator(payload: {
  username: string;
  display_name: string;
  password: string;
  role: "owner" | "moderator";
}) {
  return adminRequest<AdminOperator>("/api/admin/operators", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function patchOperator(
  operatorId: string,
  payload: { display_name?: string; role?: "owner" | "moderator"; active?: boolean; password?: string }
) {
  return adminRequest<AdminOperator>(`/api/admin/operators/${operatorId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function changeOwnPassword(currentPassword: string, newPassword: string) {
  return adminRequest<{ ok: boolean; token: string }>("/api/admin/password", {
    method: "POST",
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
}

export function fetchAdminOverview() {
  return adminRequest<AdminOverview>("/api/admin/overview");
}

export function patchFlagStatus(flagId: string, status: string) {
  return adminRequest<AdminFlag>(`/api/admin/flags/${flagId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deleteFlag(flagId: string) {
  return adminRequest<{ deleted: boolean }>(`/api/admin/flags/${flagId}`, {
    method: "DELETE",
  });
}

export function patchReportStatus(reportId: string, status: string) {
  return adminRequest<AdminReport>(`/api/admin/reports/${reportId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function fetchWorkflow(serviceId: string) {
  return adminRequest<AdminWorkflow>(`/api/admin/workflows/${serviceId}`);
}

export function patchWorkflowSummary(serviceId: string, summary: string) {
  return adminRequest<{
    status: string;
    workflow: AdminWorkflow;
    closed_reports?: number;
  }>(`/api/admin/workflows/${serviceId}`, {
    method: "PATCH",
    body: JSON.stringify({ summary }),
  });
}

export function fetchCatalogMisses(days = 7) {
  return adminRequest<AdminCatalogMisses>(`/api/admin/catalog-misses?days=${days}`);
}

export function runWorkflowAudit(serviceId: string) {
  return adminRequest<{
    service_id: string;
    audits: { url: string; status: string; error?: string; [key: string]: unknown }[];
  }>(`/api/admin/workflows/${serviceId}/audit`, { method: "POST" });
}

export function probeOfficialSites() {
  return adminRequest<AdminHealthItem[]>("/api/admin/health/probe", { method: "POST" });
}
