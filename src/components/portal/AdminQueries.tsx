"use client";

import { useCallback, useEffect, useState } from "react";
import { H2 } from "@/components/Shell";
import { call, readAll } from "@/lib/supabase";
import { messageOf, queryRef, when, type Query, type QueryMessage, type QueryStatus } from "@/lib/portal";
import type { Access } from "./Gate";
import Thread from "./Thread";
import { Area, Button, Field, inputClass, Say, Tag } from "./ui";

/** Staff who have logged in, so can be given a query. */
type Staff = { id: string; email: string; roles: string };

const label: Record<QueryStatus, string> = { open: "Open", answered: "Answered", closed: "Closed" };
const statuses: QueryStatus[] = ["open", "answered", "closed"];
const select = `${inputClass} h-[42px]`;

export default function AdminQueries({ access }: { access: Access }) {
  const manages = access.can("queries.manage");
  const [queries, setQueries] = useState<Query[]>();
  const [emails, setEmails] = useState(new Map<string, string>());
  const [staff, setStaff] = useState<Staff[]>([]);
  const [filter, setFilter] = useState<QueryStatus | "all">("open");
  const [who, setWho] = useState("all");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string>();
  const [messages, setMessages] = useState<QueryMessage[]>();
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = useCallback(async () => {
    const all = await readAll<Query>("queries", "number");
    // Someone's own questions come back too, but those belong on their Queries page.
    setQueries((manages ? all : all.filter((q) => q.assignee_id === access.userId)).reverse());
    if (!manages) return;
    const [profiles, given, roles] = await Promise.all([
      readAll<{ id: string; email: string }>("profiles", "id"),
      readAll<{ user_id: string; role: string }>("user_roles", "user_id,role"),
      readAll<{ key: string; label: string }>("roles", "sort"),
    ]);
    const names = new Map(profiles.map((p) => [p.id, p.email]));
    setEmails(names);
    setStaff([...new Set(given.map((g) => g.user_id))].map((id) => ({
      id,
      email: names.get(id) ?? id,
      roles: roles.filter((r) => given.some((g) => g.user_id === id && g.role === r.key)).map((r) => r.label).join(", "),
    })).sort((a, b) => a.email.localeCompare(b.email)));
  }, [manages, access.userId]);
  useEffect(() => { load().catch((e) => setError(messageOf(e))); }, [load]);

  const loadMessages = async (id: string) => setMessages(await readAll<QueryMessage>("query_messages", "id", { query_id: id }));

  const run = async (done: string, work: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    setOk("");
    try {
      await work();
      setOk(done);
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  };

  const open = (id?: string) => {
    setPicked(id);
    setMessages(undefined);
    setAnswer("");
    void run("", async () => { if (id) await loadMessages(id); else await load(); });
  };

  const assigneeOf = (q: Query) =>
    !q.assignee_id ? "Nobody" : q.assignee_id === access.userId ? "You" : emails.get(q.assignee_id) ?? "Someone else";

  const query = queries?.find((q) => q.id === picked);
  if (query) {
    return (
      <>
        <Button quiet onClick={() => open()}>← All queries</Button>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <h2 className="min-w-0 text-[1.9rem] [overflow-wrap:anywhere]">{query.subject}</h2>
          <Tag strong={query.status === "open"}>{label[query.status]}</Tag>
        </div>
        <dl className="mt-4 grid gap-x-10 gap-y-3 text-[14.5px] sm:grid-cols-3">
          {[
            ["Reference", queryRef(query)],
            ["Asked", when(query.created_at)],
            ...(manages ? [["Asked by", emails.get(query.asker_id) ?? ""]] : []),
          ].map(([k, v]) => (
            <div key={k}><dt className="text-ink/70">{k}</dt><dd className="text-left [overflow-wrap:anywhere]">{v}</dd></div>
          ))}
        </dl>
        {manages && (
          <label className="mt-5 block max-w-xl text-[13.5px] text-ink/80">
            Assigned to
            <select className={select} disabled={busy} value={query.assignee_id ?? ""} onChange={(e) => {
              const to = e.target.value || null;
              void run(!to ? "Nobody is assigned now." : to === access.userId ? "Assigned to you." : "Assigned. We are emailing them.", async () => {
                await call("assign_query", { p_id: query.id, p_user: to });
                await load();
              });
            }}>
              <option value="">Nobody</option>
              {query.assignee_id && !staff.some((s) => s.id === query.assignee_id) && (
                <option value={query.assignee_id}>{emails.get(query.assignee_id)} (no longer has a role)</option>
              )}
              {staff.map((s) => <option key={s.id} value={s.id}>{s.email} ({s.roles})</option>)}
            </select>
          </label>
        )}
        {messages ? (
          <Thread messages={messages} nameOf={(m) => {
            if (!m.from_staff) return manages ? emails.get(query.asker_id) ?? "The person who asked" : "The person who asked";
            const by = m.author_id === access.userId ? "you" : m.author_id && emails.get(m.author_id);
            return by ? `Organising Committee (${by})` : "Organising Committee";
          }} />
        ) : !error && <div role="status" className="mt-5">Loading…</div>}
        <Say error={error} ok={ok} />
        <form className="mt-6 max-w-3xl" onSubmit={(e) => {
          e.preventDefault();
          void run("Answer sent. We are emailing them that it is here.", async () => {
            await call("answer_query", { p_id: query.id, p_body: answer });
            setAnswer("");
            await Promise.all([load(), loadMessages(query.id)]);
          });
        }}>
          <Area label="Your answer. They see it as coming from the Organising Committee." required maxLength={5000} value={answer} onChange={(e) => setAnswer(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>Send answer</Button>
            <Button quiet disabled={busy} onClick={() => void run(query.status === "closed" ? "Opened again." : "Closed.", async () => {
              await call("set_query_closed", { p_id: query.id, p_closed: query.status !== "closed" });
              await load();
            })}>
              {query.status === "closed" ? "Open again" : "Close query"}
            </Button>
          </div>
        </form>
      </>
    );
  }

  const q = search.trim().toLowerCase();
  const byPerson = (queries ?? []).filter((x) =>
    (who === "all" || (x.assignee_id ?? "") === who) &&
    `${queryRef(x)} ${x.subject} ${emails.get(x.asker_id) ?? ""}`.toLowerCase().includes(q));
  const shown = byPerson.filter((x) => filter === "all" || x.status === filter);

  return (
    <>
      <H2 sub={manages ? "Open ones are waiting for an answer." : "These are assigned to you. Open ones are waiting for an answer."}>Queries</H2>
      <Say error={error} ok={ok} />
      {!queries && !error && <div role="status" className="mt-6">Loading…</div>}
      {queries && (
        <>
          <div className="mt-6 flex flex-wrap items-end gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {([...statuses, "all"] as const).map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>
                  {s === "all" ? "All" : label[s]} {s === "all" ? byPerson.length : byPerson.filter((x) => x.status === s).length}
                </button>
              ))}
            </div>
            {manages && (
              <label className="min-w-[14rem] flex-1 text-[13.5px] text-ink/80">
                Assigned to
                <select className={select} value={who} onChange={(e) => setWho(e.target.value)}>
                  <option value="all">Anyone</option>
                  <option value="">Nobody yet</option>
                  {staff.map((s) => <option key={s.id} value={s.id}>{s.email}</option>)}
                </select>
              </label>
            )}
            <div className="min-w-[14rem] flex-1"><Field label="Search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          </div>
          {shown.length === 0 ? (
            <div className="mt-6 text-[15px]">{queries.length ? "Nothing matches." : manages ? "No one has asked anything yet." : "Nothing is assigned to you."}</div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[14px]">
                <thead>
                  <tr className="border-b border-ink/35">
                    {["Reference", "Subject", "Status", ...(manages ? ["Assigned to"] : []), "Last change"].map((h) => <th key={h} className="py-2 pr-4 font-medium">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((x) => (
                    <tr key={x.id} className="border-b border-ink/15 align-top">
                      <td className="datum py-2.5 pr-4 text-[13px]">{queryRef(x)}</td>
                      <td className="py-2.5 pr-4 [overflow-wrap:anywhere]">
                        <button type="button" onClick={() => open(x.id)} className="cursor-pointer border-b border-navy/40 text-left text-navy hover:border-navy">{x.subject}</button>
                        {manages && <div className="text-[13px] text-ink/70">{emails.get(x.asker_id)}</div>}
                      </td>
                      <td className="py-2.5 pr-4"><Tag strong={x.status === "open"}>{label[x.status]}</Tag></td>
                      {manages && <td className="py-2.5 pr-4 [overflow-wrap:anywhere]">{assigneeOf(x)}</td>}
                      <td className="whitespace-nowrap py-2.5">{when(x.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
