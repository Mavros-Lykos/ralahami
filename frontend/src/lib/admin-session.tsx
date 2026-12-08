"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AdminAuthError,
  AdminOperator,
  AdminOverview,
  clearAdminToken,
  fetchAdminOverview,
  fetchAdminSession,
  loginAdmin,
  logoutAdmin,
  readAdminToken,
  writeAdminToken,
} from "./admin-api";

interface AdminSessionValue {
  ready: boolean;
  signedIn: boolean;
  loading: boolean;
  error: string;
  overview: AdminOverview | null;
  operator: AdminOperator | null;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  refresh: () => Promise<void>;
}

const AdminSessionContext = createContext<AdminSessionValue | null>(null);

export function AdminSessionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [operator, setOperator] = useState<AdminOperator | null>(null);

  const refresh = useCallback(async () => {
    const session = await fetchAdminSession();
    const data = await fetchAdminOverview();
    setOperator(session.operator);
    setOverview(data);
    setSignedIn(true);
  }, []);

  useEffect(() => {
    const token = readAdminToken();
    if (!token) {
      setReady(true);
      return;
    }
    refresh()
      .catch(() => {
        clearAdminToken();
        setSignedIn(false);
        setOperator(null);
      })
      .finally(() => setReady(true));
  }, [refresh]);

  const signIn = useCallback(
    async (username: string, password: string) => {
      setLoading(true);
      setError("");
      try {
        const result = await loginAdmin(username.trim(), password);
        writeAdminToken(result.token);
        setOperator(result.operator);
        await refresh();
      } catch (err) {
        clearAdminToken();
        setSignedIn(false);
        setOverview(null);
        setOperator(null);
        setError(
          err instanceof AdminAuthError
            ? "Username or password is wrong."
            : err instanceof Error
              ? err.message
              : "The desk could not be reached."
        );
      } finally {
        setLoading(false);
      }
    },
    [refresh]
  );

  const signOut = useCallback(() => {
    void logoutAdmin().catch(() => undefined);
    clearAdminToken();
    setSignedIn(false);
    setOverview(null);
    setOperator(null);
    setError("");
  }, []);

  const value = useMemo(
    () => ({
      ready,
      signedIn,
      loading,
      error,
      overview,
      operator,
      signIn,
      signOut,
      refresh,
    }),
    [ready, signedIn, loading, error, overview, operator, signIn, signOut, refresh]
  );

  return (
    <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>
  );
}

export function useAdminSession() {
  const ctx = useContext(AdminSessionContext);
  if (!ctx) throw new Error("useAdminSession must be used inside AdminSessionProvider");
  return ctx;
}
