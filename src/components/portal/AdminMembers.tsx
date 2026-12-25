"use client";

import { useEffect, useState } from "react";
import { readAll } from "@/lib/supabase";
import { messageOf } from "@/lib/portal";
import { H2 } from "@/components/Shell";
import { Say, Tag } from "./ui";

type Role = { key: string; label: string; description: string };
type Member = { email: string; roles: string[]; invited: boolean };

/** A list only. Roles are given and taken away in the database (see the README), never from the website. */
export default function AdminMembers() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [members, setMembers] = useState<Member[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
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
    })().catch((e) => setError(messageOf(e)));
  }, []);

  return (
    <>
      <H2 sub="Roles can only be given or taken away in the database, not from this website.">Members and roles</H2>
      <Say error={error} />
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
                {m.roles.map((r) => <Tag key={r}>{roles.find((x) => x.key === r)?.label ?? r}</Tag>)}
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
