"use client";

import { useCallback, useEffect, useState } from "react";
import { call, readAll } from "@/lib/supabase";
import {
  byPosition, messageOf, paymentLabel, refOf, statusLabel, when,
  type Participant, type Payment, type Registration, type Status, type Team,
} from "@/lib/portal";
import { downloadCsv } from "@/lib/csv";
import { H2 } from "@/components/Shell";
import type { Access } from "./Gate";
import AdminRegistration from "./AdminRegistration";
import { Button, Field, Say, Tag } from "./ui";

export type Row = { reg: Registration; teams: Team[]; people: Participant[]; payment?: Payment; duplicate: boolean };

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const statuses: Status[] = ["submitted", "changes_requested", "confirmed", "rejected"];

function groupBy<T extends { registration_id: string }>(items: T[]) {
  const map = new Map<string, T[]>();
  for (const i of items) map.set(i.registration_id, [...(map.get(i.registration_id) ?? []), i]);
  return map;
}

export default function AdminRegistrations({ access }: { access: Access }) {
  const [rows, setRows] = useState<Row[]>();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const seesPeople = access.can("participants.read");
  const seesPayments = access.can("payments.read");

  const load = useCallback(async () => {
    try {
      const [[settings], all, teams, people, payments] = await Promise.all([
        readAll<{ registration_open: boolean }>("settings", "id"),
        readAll<Registration>("registrations", "number"),
        readAll<Team>("teams", "id"),
        readAll<Participant>("participants", "id"),
        readAll<Payment>("payments", "registration_id"),
      ]);
      // An organiser's own draft comes back too, but it is not for review yet.
      const regs = all.filter((r) => r.status !== "draft");
      const [teamsOf, peopleOf, paymentOf] = [groupBy(teams), groupBy(people), groupBy(payments)];
      const names = regs.filter((r) => r.status !== "rejected").map((r) => plain(r.institution));
      setOpen(settings.registration_open);
      setRows(regs.map((reg) => ({
        reg,
        teams: (teamsOf.get(reg.id) ?? []).sort(byPosition),
        people: (peopleOf.get(reg.id) ?? []).sort(byPosition),
        payment: paymentOf.get(reg.id)?.[0],
        duplicate: reg.status !== "rejected" && names.filter((n) => n === plain(reg.institution)).length > 1,
      })));
      setError("");
    } catch (e) {
      setError(messageOf(e));
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const row = rows?.find((r) => r.reg.id === picked);
  if (row) return <AdminRegistration row={row} access={access} onBack={() => setPicked(undefined)} onChange={load} />;

  const toggle = async () => {
    if (!window.confirm(open ? "Close registration? Nobody will be able to start or submit one." : "Open registration to everyone now?")) return;
    setBusy(true);
    try {
      await call("set_registration_open", { p_open: !open });
      await load();
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  };

  const q = plain(query);
  const shown = (rows ?? []).filter(({ reg }) =>
    (filter === "all" || reg.status === filter) &&
    plain(`${refOf(reg)} ${reg.institution} ${reg.country} ${reg.contact_name} ${reg.contact_email}`).includes(q));

  const judges = (r: Row) => r.people.filter((p) => p.kind === "judge").length;
  const exportRegistrations = () => downloadCsv("registrations", shown.map((r) => ({
    Reference: refOf(r.reg), Status: statusLabel[r.reg.status], University: r.reg.institution, Country: r.reg.country,
    Contact: r.reg.contact_name, Email: r.reg.contact_email, Phone: r.reg.contact_phone, Submitted: r.reg.submitted_at,
    ...(seesPeople && { Teams: r.teams.length, Judges: judges(r) }),
    ...(seesPayments && {
      Payment: r.payment && paymentLabel[r.payment.status], Amount: r.payment?.amount,
      Currency: r.payment?.currency, "Payment reference": r.payment?.reference,
    }),
  })));
  const exportPeople = () => downloadCsv("people", shown.flatMap((r) => r.people.map((p) => ({
    Reference: refOf(r.reg), Status: statusLabel[r.reg.status], University: r.reg.institution, Role: p.kind,
    Team: r.teams.find((t) => t.id === p.team_id)?.name, Name: p.name, Email: p.email,
  }))));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <H2 sub={open ? "Registration is open." : "Registration is closed: people can log in, but not register."}>Registrations</H2>
        {rows && access.can("settings.manage") && (
          <Button quiet disabled={busy} onClick={() => void toggle()}>{open ? "Close registration" : "Open registration"}</Button>
        )}
      </div>
      <Say error={error} />
      {!rows && !error && <div role="status" className="mt-6">Loading…</div>}
      {rows && (
        <>
          <div className="mt-6 flex flex-wrap items-end gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {(["all", ...statuses] as const).map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>
                  {s === "all" ? "All" : statusLabel[s]} {s === "all" ? rows.length : rows.filter((r) => r.reg.status === s).length}
                </button>
              ))}
            </div>
            <div className="min-w-[14rem] flex-1"><Field label="Search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
          </div>

          {shown.length === 0 ? (
            <div className="mt-6 text-[15px]">{rows.length ? "Nothing matches." : "No one has submitted a registration yet."}</div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[14px]">
                <thead>
                  <tr className="border-b border-ink/35">
                    {["Reference", "University", "Status", ...(seesPeople ? ["Teams", "Judges"] : []), ...(seesPayments ? ["Payment"] : []), "Submitted"]
                      .map((h) => <th key={h} className="py-2 pr-4 font-medium">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.reg.id} className="border-b border-ink/15 align-top">
                      <td className="datum py-2.5 pr-4 text-[13px]">{refOf(r.reg)}</td>
                      <td className="py-2.5 pr-4">
                        <button type="button" onClick={() => setPicked(r.reg.id)} className="cursor-pointer border-b border-navy/40 text-left text-navy hover:border-navy">{r.reg.institution}</button>
                        <div className="text-[13px] text-ink/70">{r.reg.country}{r.duplicate && " · Same university as another entry"}</div>
                      </td>
                      <td className="py-2.5 pr-4"><Tag strong={r.reg.status === "confirmed"}>{statusLabel[r.reg.status]}</Tag></td>
                      {seesPeople && <><td className="py-2.5 pr-4">{r.teams.length}</td><td className="py-2.5 pr-4">{judges(r)}</td></>}
                      {seesPayments && <td className="py-2.5 pr-4">{r.payment && paymentLabel[r.payment.status]}</td>}
                      <td className="whitespace-nowrap py-2.5">{when(r.reg.submitted_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {shown.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button quiet onClick={exportRegistrations}>Download registrations (CSV)</Button>
              {seesPeople && <Button quiet onClick={exportPeople}>Download people (CSV)</Button>}
            </div>
          )}
        </>
      )}
    </>
  );
}
