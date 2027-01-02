"use client";

import { when, type QueryMessage } from "@/lib/portal";

/** The messages in a query, oldest first. `nameOf` says who wrote each one. */
export default function Thread({ messages, nameOf }: { messages: QueryMessage[]; nameOf: (m: QueryMessage) => string }) {
  return (
    <ol className="mt-5 max-w-3xl space-y-4">
      {messages.map((m) => (
        <li key={m.id} className={`border-l-2 px-4 py-3 text-left ${m.from_staff ? "border-gold bg-gold/10" : "border-navy/50 bg-navy/5"}`}>
          <div className="text-[13px] text-ink/70 [overflow-wrap:anywhere]">{nameOf(m)} · {when(m.created_at)}</div>
          <div className="mt-1 whitespace-pre-wrap text-[15px] [overflow-wrap:anywhere]">{m.body}</div>
        </li>
      ))}
    </ol>
  );
}
