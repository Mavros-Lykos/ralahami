"use client";

import React, { type ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminSession } from "@/lib/admin-session";

const NAV = [
  { href: "/admin", label: "Desk" },
  { href: "/admin/inbox", label: "Inbox" },
  { href: "/admin/misses", label: "Misses" },
  { href: "/admin/files", label: "Files" },
  { href: "/admin/models", label: "Models" },
  { href: "/admin/people", label: "People" },
] as const;

export function AdminFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { overview, operator, signOut } = useAdminSession();
  const [navOpen, setNavOpen] = useState(false);
  const inboxCount = (overview?.flags.open ?? 0) + (overview?.reports.open ?? 0);
  const navItems = NAV;

  return (
    <div className="flex min-h-dvh bg-[#faf7ef] text-[#132c26]">
      <aside className="hidden w-56 shrink-0 flex-col bg-[#0e4a3c] text-[#e7f6f0] md:flex">
        <div className="px-5 py-6">
          <p className="text-sm font-semibold text-white">Ralahami Desk</p>
          <p className="mt-1 text-xs text-[#c9e6db]">{operator?.display_name || "Signed in"}</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {navItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm ${
                  active ? "bg-white/10 text-white" : "text-[#d7efe6] hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
                {item.href === "/admin/inbox" && inboxCount > 0 ? (
                  <span className="ml-2 text-xs text-white"> {inboxCount}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="px-5 py-5">
          <button
            type="button"
            onClick={signOut}
            className="text-sm text-[#d7efe6] underline underline-offset-4"
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-[#dccfb2] bg-white px-4 py-3 md:px-8">
          <button
            type="button"
            className="text-sm font-semibold md:hidden"
            onClick={() => setNavOpen((open) => !open)}
          >
            Menu
          </button>
          <p className="text-sm text-[#3d5a50]">
            {overview?.desk.gemini_configured ? "Lookup is on." : "Lookup is off."}{" "}
            No citizen chats or photos are stored here.
          </p>
        </header>
        {navOpen ? (
          <nav className="flex flex-wrap gap-3 border-b border-[#dccfb2] bg-white px-4 py-3 md:hidden">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setNavOpen(false)}
                className="text-sm font-semibold text-[#0e4a3c] underline underline-offset-4"
              >
                {item.label}
              </Link>
            ))}
            <button type="button" onClick={signOut} className="text-sm text-[#3d5a50]">
              Sign out
            </button>
          </nav>
        ) : null}
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminLogin() {
  const { signIn, loading, error } = useAdminSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#faf7ef] px-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void signIn(username, password);
        }}
        className="w-full max-w-md rounded-2xl border border-[#dccfb2] bg-white px-6 py-8 sm:px-8"
      >
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#132c26]">
          Sign in
        </h1>
        <p className="mt-3 text-base leading-7 text-[#3d5a50]">
          This desk is for operators. Citizens do not have accounts.
        </p>
        <label className="mt-6 block space-y-2">
          <span className="text-sm font-medium text-[#3d5a50]">Username</span>
          <input
            type="text"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
          />
        </label>
        <label className="mt-4 block space-y-2">
          <span className="text-sm font-medium text-[#3d5a50]">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className="w-full rounded-xl border border-[#dccfb2] bg-white px-4 py-3 text-base"
          />
        </label>
        {error ? <p className="mt-3 text-sm text-[#7c2d12]">{error}</p> : null}
        <button
          type="submit"
          disabled={loading || !username.trim() || !password}
          className="mt-6 w-full rounded-xl bg-[#0e4a3c] py-3 text-base font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Opening…" : "Open desk"}
        </button>
      </form>
    </div>
  );
}

export function StatusMark({ value }: { value: string }) {
  return (
    <span className="text-sm text-[#3d5a50]">{value.replaceAll("_", " ")}</span>
  );
}
