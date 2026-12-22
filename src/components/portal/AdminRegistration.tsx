"use client";

import { useCallback, useEffect, useState } from "react";
import { call, readAll } from "@/lib/supabase";
import { messageOf, paymentLabel, refOf, statusLabel, when, type PaymentStatus, type Status } from "@/lib/portal";
import type { Access } from "./Gate";
import type { Row } from "./AdminRegistrations";
import TeamList from "./TeamList";
import { Button, Field, inputClass, Say, Tag } from "./ui";

type Note = { id: number; author_email: string; body: string; created_at: string };

const area = `${inputClass} min-h-24`;

/** The moves the database allows from each status. */
const moves: Record<Status, { to: Status; label: string }[]> = {
  draft: [],
  submitted: [
    { to: "confirmed", label: "Confirm" },
    { to: "changes_requested", label: "Ask for changes" },
    { to: "rejected", label: "Reject" },
  ],
  changes_requested: [],
  confirmed: [{ to: "changes_requested", label: "Reopen for changes" }],
  rejected: [{ to: "changes_requested", label: "Reopen for changes" }],
};

export default function AdminRegistration({
  row: { reg, teams, people, payment, duplicate },
  access,
  onBack,
  onChange,
}: {
  row: Row;
  access: Access;
  onBack: () => void;
  onChange: () => Promise<void>;
}) {
  const reviews = access.can("registrations.review");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [pay, setPay] = useState({
    status: payment?.status ?? ("unpaid" as PaymentStatus),
    amount: payment?.amount?.toString() ?? "",
    currency: payment?.currency ?? "",
    reference: payment?.reference ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const loadNotes = useCallback(async () => {
    if (reviews) setNotes(await readAll<Note>("registration_notes", "id", { registration_id: reg.id }));
  }, [reviews, reg.id]);
  useEffect(() => { loadNotes().catch((e) => setError(messageOf(e))); }, [loadNotes]);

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

  const decide = (to: Status) =>
    run(`Now ${statusLabel[to].toLowerCase()}. The university sees this in its portal. No email is sent, so write to them.`, async () => {
      await call("review_registration", { p_id: reg.id, p_decision: to, p_message: message });
      setMessage("");
      await onChange();
    });

  return (
    <>
      <Button quiet onClick={onBack}>← All registrations</Button>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h2 className="text-[1.9rem]">{reg.institution}</h2>
        <Tag strong={reg.status === "confirmed"}>{statusLabel[reg.status]}</Tag>
      </div>
      {duplicate && <div className="mt-2 text-[14.5px]">Another registration names the same university. Check which one is right.</div>}
      <dl className="mt-4 grid gap-x-10 gap-y-3 text-[14.5px] sm:grid-cols-3">
        {[
          ["Reference", refOf(reg)],
          ["Country", reg.country],
          ["Submitted", when(reg.submitted_at)],
          ["Contact", reg.contact_name],
          ["Email", reg.contact_email],
          ["Phone", reg.contact_phone || "Not given"],
        ].map(([k, v]) => (
          <div key={k}><dt className="text-ink/70">{k}</dt><dd className="text-left [overflow-wrap:anywhere]">{v}</dd></div>
        ))}
      </dl>
      <Say error={error} ok={ok} />

      {access.can("participants.read") && (
        <section className="mt-9 border-t border-ink/15 pt-6">
          <h3 className="text-[1.4rem]">Teams and judges</h3>
          <TeamList teams={teams} people={people} />
        </section>
      )}

      {payment && access.can("payments.read") && (
        <section className="mt-9 border-t border-ink/15 pt-6">
          <h3 className="text-[1.4rem]">Payment</h3>
          <form onSubmit={(e) => {
            e.preventDefault();
            void run("Payment saved.", async () => {
              await call("record_payment", {
                p_id: reg.id, p_status: pay.status, p_amount: pay.amount === "" ? null : Number(pay.amount),
                p_currency: pay.currency, p_reference: pay.reference,
              });
              await onChange();
            });
          }}>
            <fieldset disabled={busy || !access.can("payments.write")} className="mt-4 grid max-w-4xl items-end gap-4 sm:grid-cols-[13rem_9rem_7rem_1fr]">
              <label className="block text-[13.5px] text-ink/80">
                Status
                <select className={`${inputClass} h-[42px]`} value={pay.status} onChange={(e) => setPay({ ...pay, status: e.target.value as PaymentStatus })}>
                  {Object.entries(paymentLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <Field label="Amount" type="number" min="0.01" step="0.01" required={pay.status !== "unpaid"} value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
              <Field label="Currency" placeholder="INR" pattern="[A-Za-z]{3}" title="Three letters, such as INR" maxLength={3} required={pay.status !== "unpaid"} value={pay.currency} onChange={(e) => setPay({ ...pay, currency: e.target.value.toUpperCase() })} />
              <Field label="Bank or transaction reference" maxLength={200} value={pay.reference} onChange={(e) => setPay({ ...pay, reference: e.target.value })} />
            </fieldset>
            {access.can("payments.write") && <Button type="submit" quiet disabled={busy} className="mt-4">Save payment</Button>}
          </form>
        </section>
      )}

      {reviews && (
        <section className="mt-9 border-t border-ink/15 pt-6">
          <h3 className="text-[1.4rem]">Decision</h3>
          {reg.review_message && (
            <blockquote className="mt-3 max-w-3xl whitespace-pre-wrap border-l-2 border-gold px-4 py-2 text-left text-[14.5px]">
              Last message to the university: {reg.review_message}
            </blockquote>
          )}
          {moves[reg.status].length === 0 ? (
            <div className="mt-3 text-[14.5px]">Waiting for the university to edit and submit again.</div>
          ) : (
            <>
              <label className="mt-4 block max-w-3xl text-[13.5px] text-ink/80">
                Message to the university (needed unless you are confirming)
                <textarea className={area} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
              </label>
              <div className="mt-3 flex flex-wrap gap-3">
                {moves[reg.status].map((m) => (
                  <Button key={m.to} quiet={m.to !== "confirmed"} disabled={busy} onClick={() => void decide(m.to)}>{m.label}</Button>
                ))}
              </div>
              {reg.status === "submitted" && payment?.status !== "verified" && (
                <div className="mt-3 text-[13.5px] text-ink/75">You can confirm once the payment is marked verified.</div>
              )}
            </>
          )}

          <h3 className="mt-9 text-[1.4rem]">Internal notes</h3>
          <div className="mt-1 text-[13.5px] text-ink/75">The university never sees these.</div>
          <ul className="mt-3 max-w-3xl space-y-3 text-[14.5px]">
            {notes.map((n) => (
              <li key={n.id} className="border-l-2 border-ink/25 pl-4 text-left">
                <div className="whitespace-pre-wrap">{n.body}</div>
                <div className="text-[12.5px] text-ink/70">{n.author_email} · {when(n.created_at)}</div>
              </li>
            ))}
          </ul>
          <form className="mt-4 max-w-3xl" onSubmit={(e) => {
            e.preventDefault();
            void run("Note added.", async () => {
              await call("add_registration_note", { p_id: reg.id, p_body: note });
              setNote("");
              await loadNotes();
            });
          }}>
            <label className="block text-[13.5px] text-ink/80">
              Add a note
              <textarea className={area} required maxLength={4000} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            <Button type="submit" quiet disabled={busy} className="mt-3">Add note</Button>
          </form>
        </section>
      )}
    </>
  );
}
