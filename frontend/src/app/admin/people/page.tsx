"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useAdminSession } from "@/lib/admin-session";
import {
  AdminAuthError,
  AdminOperator,
  changeOwnPassword,
  createOperator,
  fetchOperators,
  patchOperator,
  writeAdminToken,
} from "@/lib/admin-api";

export default function AdminPeoplePage() {
  const { operator, signOut } = useAdminSession();
  const isOwner = operator?.role === "owner";
  const [people, setPeople] = useState<AdminOperator[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"moderator" | "owner">("moderator");
  const [resetId, setResetId] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const load = useCallback(async () => {
    if (!isOwner) return;
    const data = await fetchOperators();
    setPeople(data.items);
  }, [isOwner]);

  useEffect(() => {
    load().catch((err) => {
      if (err instanceof AdminAuthError) signOut();
      else setError(err instanceof Error ? err.message : "People could not be loaded.");
    });
  }, [load, signOut]);

  const run = async (id: string, work: () => Promise<void>) => {
    setBusy(id);
    setError("");
    try {
      await work();
      await load();
    } catch (err) {
      if (err instanceof AdminAuthError) signOut();
      else setError(err instanceof Error ? err.message : "That change did not save.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">People</h1>
        <p className="mt-3 max-w-[40rem] text-lg leading-8 text-[#3d5c50]">
          Operators who can open this desk. Citizens never get an account.
        </p>
      </header>

      {error ? <p className="text-sm text-[#8a3b12]">{error}</p> : null}

      {isOwner ? (
        <>
          <section>
            <h2 className="text-2xl font-semibold">Add an operator</h2>
            <form
              className="mt-6 grid gap-4 sm:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                void run("create", async () => {
                  await createOperator({
                    username,
                    display_name: displayName,
                    password,
                    role,
                  });
                  setUsername("");
                  setDisplayName("");
                  setPassword("");
                  setRole("moderator");
                });
              }}
            >
              <label className="space-y-2">
                <span className="text-sm font-medium text-[#3d5c50]">Username</span>
                <input
                  required
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="off"
                  className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-[#3d5c50]">Name</span>
                <input
                  required
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-[#3d5c50]">Password</span>
                <input
                  required
                  type="password"
                  minLength={10}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-[#3d5c50]">Role</span>
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value as "owner" | "moderator")}
                  className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base"
                >
                  <option value="moderator">Moderator</option>
                  <option value="owner">Owner</option>
                </select>
              </label>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={busy === "create"}
                  className="rounded-xl bg-[#0e4a3c] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {busy === "create" ? "Saving…" : "Add to desk"}
                </button>
              </div>
            </form>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">On this desk</h2>
            <ul className="mt-6 divide-y divide-[#c5ddd0] border-t border-[#c5ddd0]">
              {people.length === 0 ? (
                <li className="py-6 text-base text-[#3d5c50]">No operators yet.</li>
              ) : (
                people.map((person) => (
                  <li key={person.operator_id} className="space-y-3 py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold">{person.display_name}</p>
                        <p className="mt-1 text-sm text-[#3d5c50]">
                          {person.username} · {person.role}
                          {person.active ? "" : " · paused"}
                        </p>
                      </div>
                      {person.operator_id !== operator?.operator_id ? (
                        <button
                          type="button"
                          disabled={busy === person.operator_id}
                          onClick={() =>
                            void run(person.operator_id, () =>
                              patchOperator(person.operator_id, { active: !person.active }).then(() => undefined)
                            )
                          }
                          className="text-sm font-semibold text-[#0e4a3c] underline underline-offset-4"
                        >
                          {person.active ? "Pause" : "Restore"}
                        </button>
                      ) : (
                        <p className="text-sm text-[#3d5c50]">You</p>
                      )}
                    </div>
                    {person.operator_id !== operator?.operator_id ? (
                      <div className="flex flex-wrap items-end gap-3">
                        <label className="space-y-1">
                          <span className="text-sm text-[#3d5c50]">New password</span>
                          <input
                            type="password"
                            minLength={10}
                            value={resetId === person.operator_id ? resetPassword : ""}
                            onChange={(event) => {
                              setResetId(person.operator_id);
                              setResetPassword(event.target.value);
                            }}
                            autoComplete="new-password"
                            className="rounded-xl border border-[#c5ddd0] bg-white px-3 py-2 text-sm"
                          />
                        </label>
                        <button
                          type="button"
                          disabled={busy === `pw-${person.operator_id}` || resetId !== person.operator_id || resetPassword.length < 10}
                          onClick={() =>
                            void run(`pw-${person.operator_id}`, async () => {
                              await patchOperator(person.operator_id, { password: resetPassword });
                              setResetPassword("");
                              setResetId("");
                            })
                          }
                          className="text-sm font-semibold text-[#0e4a3c] underline underline-offset-4 disabled:opacity-50"
                        >
                          Set password
                        </button>
                      </div>
                    ) : null}
                  </li>
                ))
              )}
            </ul>
          </section>
        </>
      ) : (
        <p className="text-base text-[#3d5c50]">Only an owner can add or pause people.</p>
      )}

      <section>
        <h2 className="text-2xl font-semibold">Your password</h2>
        <form
          className="mt-6 grid max-w-md gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void run("self", async () => {
              const result = await changeOwnPassword(currentPassword, newPassword);
              writeAdminToken(result.token);
              setCurrentPassword("");
              setNewPassword("");
            });
          }}
        >
          <label className="space-y-2">
            <span className="text-sm font-medium text-[#3d5c50]">Current password</span>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-[#3d5c50]">New password</span>
            <input
              required
              type="password"
              minLength={10}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              className="w-full rounded-xl border border-[#c5ddd0] bg-white px-4 py-3 text-base"
            />
          </label>
          <button
            type="submit"
            disabled={busy === "self"}
            className="rounded-xl bg-[#0e4a3c] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy === "self" ? "Saving…" : "Save password"}
          </button>
        </form>
      </section>
    </div>
  );
}
