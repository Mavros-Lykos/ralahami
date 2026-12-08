"use client";

import React, { type ReactNode } from "react";
import { AdminSessionProvider, useAdminSession } from "@/lib/admin-session";
import { AdminFrame, AdminLogin } from "./AdminFrame";

function AdminGate({ children }: { children: ReactNode }) {
  const { ready, signedIn } = useAdminSession();
  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#f3f6f4] text-[#3d5c50]">
        Opening desk…
      </div>
    );
  }
  if (!signedIn) return <AdminLogin />;
  return <AdminFrame>{children}</AdminFrame>;
}

export function AdminApp({ children }: { children: ReactNode }) {
  return (
    <AdminSessionProvider>
      <AdminGate>{children}</AdminGate>
    </AdminSessionProvider>
  );
}
