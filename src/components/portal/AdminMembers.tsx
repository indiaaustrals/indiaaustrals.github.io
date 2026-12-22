"use client";

import { useCallback, useEffect, useState } from "react";
import { call, readAll } from "@/lib/supabase";
import { messageOf } from "@/lib/portal";
import { H2 } from "@/components/Shell";
import type { Access } from "./Gate";
import { Button, Field, inputClass, Say } from "./ui";

type Role = { key: string; label: string; description: string; sort: number };
type Member = { email: string; roles: string[]; invited: boolean };

export default function AdminMembers({ access }: { access: Access }) {
  const manage = access.can("roles.manage");
  const [roles, setRoles] = useState<Role[]>([]);
  const [members, setMembers] = useState<Member[]>();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("org_comm");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = useCallback(async () => {
    try {
      const [roles, profiles, given, invites] = await Promise.all([
        readAll<Role>("roles", "sort"),
        readAll<{ id: string; email: string }>("profiles", "id"),
        readAll<{ user_id: string; role: string }>("user_roles", "user_id"),
        readAll<{ email: string; role: string }>("role_invites", "email"),
      ]);
      const emails = new Map(profiles.map((p) => [p.id, p.email]));
      const found = new Map<string, Member>();
      const add = (email: string, role: string, invited: boolean) => {
        const m = found.get(email) ?? { email, roles: [], invited };
        m.roles.push(role);
        found.set(email, m);
      };
      given.forEach((g) => add(emails.get(g.user_id) ?? g.user_id, g.role, false));
      invites.forEach((i) => add(i.email, i.role, true));
      setRoles(roles);
      setMembers([...found.values()].sort((a, b) => a.email.localeCompare(b.email)));
    } catch (e) {
      setError(messageOf(e));
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const label = (key: string) => roles.find((r) => r.key === key)?.label ?? key;

  const run = async (fn: "grant_role" | "revoke_role", who: string, key: string) => {
    setBusy(true);
    setError("");
    setOk("");
    try {
      await call(fn, { p_email: who, p_role: key });
      setOk(fn === "grant_role" ? `${who} now has the ${label(key)} role.` : `${who} no longer has the ${label(key)} role.`);
      if (fn === "grant_role") setEmail("");
      await load();
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  };

  return (
    <>
      <H2 sub="A role opens the parts of this page that role needs, and nothing else.">Members and roles</H2>

      {manage && (
        <form className="box mt-6 grid max-w-3xl items-end gap-4 p-5 sm:grid-cols-[1fr_14rem_auto]"
          onSubmit={(e) => { e.preventDefault(); void run("grant_role", email.trim().toLowerCase(), role); }}>
          <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="block text-[13.5px] text-ink/80">
            Role
            <select className={`${inputClass} h-[42px]`} value={role} onChange={(e) => setRole(e.target.value)}>
              {roles.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
            </select>
          </label>
          <Button type="submit" disabled={busy}>Add role</Button>
          <div className="text-[13px] text-ink/75 sm:col-span-3">
            Works before they have an account: the role is waiting when they first log in. We do not email them, so tell them yourself.
          </div>
        </form>
      )}
      <Say error={error} ok={ok} />

      {!members && !error && <div role="status" className="mt-6">Loading…</div>}
      {members && (
        <ul className="mt-6 border-t border-ink/15">
          {members.map((m) => (
            <li key={m.email} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ink/15 py-3 text-left text-[14.5px]">
              <span className="min-w-0 flex-1 basis-60 [overflow-wrap:anywhere]">
                {m.email}
                {m.invited && <span className="text-ink/70"> · has not logged in yet</span>}
              </span>
              <span className="flex flex-wrap gap-2">
                {m.roles.map((r) => (
                  <span key={r} className="inline-flex items-center border border-ink/35 text-[13px]">
                    <span className="px-2.5 py-1">{label(r)}</span>
                    {manage && (
                      <button type="button" disabled={busy} aria-label={`Take the ${label(r)} role from ${m.email}`}
                        className="cursor-pointer border-l border-ink/35 px-2.5 py-1 hover:bg-navy hover:text-cream"
                        onClick={() => { if (window.confirm(`Take the ${label(r)} role from ${m.email}?`)) void run("revoke_role", m.email, r); }}>
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-9 text-[1.3rem]">What each role can do</h3>
      <dl className="mt-3 max-w-3xl border-t border-ink/15 text-[14.5px]">
        {roles.map((r) => (
          <div key={r.key} className="grid gap-x-5 border-b border-ink/15 py-2.5 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">{r.label}</dt>
            <dd className="text-left">{r.description}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
