"use client";

import { useCallback, useEffect, useState } from "react";
import { Band, H2 } from "@/components/Shell";
import { call, readAll } from "@/lib/supabase";
import { messageOf, queryRef, when, type Query, type QueryMessage, type QueryStatus } from "@/lib/portal";
import Gate, { type Access } from "./Gate";
import Thread from "./Thread";
import { Area, Button, Field, Say, Tag } from "./ui";

export default function Queries() {
  return <Gate>{(access) => <Mine access={access} />}</Gate>;
}

const label: Record<QueryStatus, string> = { open: "With us", answered: "Answered", closed: "Closed" };

function Mine({ access }: { access: Access }) {
  const [queries, setQueries] = useState<Query[]>();
  const [picked, setPicked] = useState<string>();
  const [messages, setMessages] = useState<QueryMessage[]>();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  // Organisers can read other people's queries too, so ask for this person's by name.
  const load = useCallback(async () => {
    const mine = await readAll<Query>("queries", "number", { asker_id: access.userId });
    setQueries(mine.reverse());
  }, [access.userId]);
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
    setReply("");
    void run("", async () => { if (id) await loadMessages(id); });
  };

  const query = queries?.find((q) => q.id === picked);
  if (query) {
    return (
      <Band>
        <Button quiet onClick={() => open()}>← All your queries</Button>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <h2 className="min-w-0 text-[1.8rem] [overflow-wrap:anywhere]">{query.subject}</h2>
          <Tag strong={query.status === "answered"}>{label[query.status]}</Tag>
        </div>
        <div className="datum mt-1 text-[13px] text-ink/70">{queryRef(query)}</div>
        {messages ? <Thread messages={messages} nameOf={(m) => (m.from_staff ? "Organising Committee" : "You")} /> : !error && <div role="status" className="mt-5">Loading…</div>}
        <Say error={error} ok={ok} />
        <form className="mt-6 max-w-3xl" onSubmit={(e) => {
          e.preventDefault();
          void run("Sent. We will email you when we answer.", async () => {
            await call("reply_to_query", { p_id: query.id, p_body: reply });
            setReply("");
            await Promise.all([load(), loadMessages(query.id)]);
          });
        }}>
          <Area label={query.status === "closed" ? "Reply, which opens this query again" : "Add a message"} required maxLength={5000} value={reply} onChange={(e) => setReply(e.target.value)} />
          <Button type="submit" disabled={busy} className="mt-3">{busy ? "Sending…" : "Send"}</Button>
        </form>
      </Band>
    );
  }

  return (
    <>
      <Band>
        <H2 sub={`We will email ${access.email} when we answer.`}>Ask a question</H2>
        <form className="mt-5 max-w-3xl space-y-4" onSubmit={(e) => {
          e.preventDefault();
          void run("Sent. We will email you when we answer, and the answer will be on this page.", async () => {
            await call("ask_query", { p_subject: subject, p_body: body });
            setSubject("");
            setBody("");
            await load();
          });
        }}>
          <Field label="Subject" required maxLength={200} value={subject} onChange={(e) => setSubject(e.target.value)} />
          <Area label="Your question" required maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} />
          <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send question"}</Button>
        </form>
        <Say error={error} ok={ok} />
      </Band>
      {!queries && !error && <Band tone="cream"><div role="status">Loading…</div></Band>}
      {queries && queries.length > 0 && (
        <Band tone="cream">
          <H2>Your questions so far</H2>
          <ul className="mt-5 max-w-3xl border-t border-ink/15">
            {queries.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ink/15 py-3 text-left">
                <span className="min-w-0 flex-1 basis-60 [overflow-wrap:anywhere]">
                  <button type="button" onClick={() => open(q.id)} className="cursor-pointer border-b border-navy/40 text-left text-navy hover:border-navy">{q.subject}</button>
                  <span className="block text-[13px] text-ink/70">{queryRef(q)} · {when(q.updated_at)}</span>
                </span>
                <Tag strong={q.status === "answered"}>{label[q.status]}</Tag>
              </li>
            ))}
          </ul>
        </Band>
      )}
    </>
  );
}
