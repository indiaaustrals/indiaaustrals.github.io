"use client";

import { useCallback, useEffect, useState } from "react";
import { call, db, readAll } from "@/lib/supabase";
import { messageOf, when } from "@/lib/portal";
import { H2 } from "@/components/Shell";
import { Button, Field, inputClass, Say, Tag } from "./ui";

type Email = {
  id: number; kind: string; recipient: string; subject: string;
  status: "pending" | "sending" | "sent" | "failed"; attempts: number; last_error: string; created_at: string;
};
type Template = { kind: string; label: string; subject: string; body: string };

const shown = 100;
const label: Record<Email["status"], string> = { pending: "Waiting", sending: "Sending", sent: "Sent", failed: "Failed" };

export default function AdminEmails() {
  const [emails, setEmails] = useState<Email[]>();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = useCallback(async () => {
    try {
      // Failed ones are asked for separately, so an old failure never drops off the list.
      const latest = await db().from("emails").select("*").order("id", { ascending: false }).limit(shown);
      if (latest.error) throw new Error("The emails could not be loaded. Reload the page.");
      const [failed, templates] = await Promise.all([
        readAll<Email>("emails", "id", { status: "failed" }),
        readAll<Template>("email_templates", "sort"),
      ]);
      setEmails([...failed, ...(latest.data as Email[]).filter((e) => e.status !== "failed")]);
      setTemplates(templates);
    } catch (e) {
      setError(messageOf(e));
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const run = async (done: string, fn: string, args: Record<string, unknown>) => {
    setBusy(true);
    setError("");
    setOk("");
    try {
      await call(fn, args);
      setOk(done);
      await load();
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  };

  return (
    <>
      <H2 sub={`Sent within a minute or two of the change they are about. Failed ones come first, then the latest ${shown}.`}>Emails</H2>
      <Say error={error} ok={ok} />
      {!emails && !error && <div role="status" className="mt-5">Loading…</div>}
      {emails?.length === 0 && <div className="mt-5 text-[15px]">No emails yet.</div>}
      {emails && emails.length > 0 && (
        <div className="mt-5 max-h-[32rem] overflow-auto">
          <table className="w-full min-w-[760px] text-left text-[14px]">
            <thead><tr className="border-b border-ink/35">{["Status", "To", "Subject", "Written", ""].map((h) => <th key={h} className="py-2 pr-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {emails.map((m) => (
                <tr key={m.id} className="border-b border-ink/15 align-top">
                  <td className="py-2.5 pr-4"><Tag strong={m.status === "failed"}>{label[m.status]}</Tag></td>
                  <td className="py-2.5 pr-4 [overflow-wrap:anywhere]">{m.recipient}</td>
                  <td className="py-2.5 pr-4">
                    {m.subject}
                    {m.last_error && <div className="text-[13px] text-ink/70 [overflow-wrap:anywhere]">Tried {m.attempts === 1 ? "once" : `${m.attempts} times`}: {m.last_error}</div>}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-4">{when(m.created_at)}</td>
                  <td className="py-2.5">
                    {m.status === "failed" && (
                      <Button quiet disabled={busy} aria-label={`Send again to ${m.recipient}`}
                        onClick={() => void run("It will go out again within a minute or two.", "retry_email", { p_id: m.id })}>
                        Send again
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3 className="mt-9 text-[1.5rem]">Wording</h3>
      <div className="mt-2 max-w-[68ch] text-[14.5px] leading-[1.62]">
        Changes apply to emails written from now on. These placeholders are filled in for you:{" "}
        {["contact_name", "institution", "reference", "message", "portal_url", "admin_url"].map((p) => `{{${p}}}`).join(", ")}.
        The message is what an organiser typed when deciding. Emails about queries use {"{{reference}}, {{queries_url}} and {{admin_url}}"} only.
      </div>
      <div className="mt-4 max-w-3xl border-t border-ink/15">
        {templates.map((t) => (
          <details key={t.kind} className="border-b border-ink/15 py-3">
            <summary className="cursor-pointer text-[15px]">{t.label}</summary>
            <form className="mt-4 space-y-4 pb-3" onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void run(`Saved: ${t.label}.`, "save_email_template", { p_kind: t.kind, p_subject: f.get("subject"), p_body: f.get("body") });
            }}>
              <Field label="Subject" name="subject" required maxLength={200} defaultValue={t.subject} />
              <label className="block text-[13.5px] text-ink/80">
                Body
                <textarea name="body" required maxLength={5000} defaultValue={t.body} className={`${inputClass} min-h-64`} />
              </label>
              <Button type="submit" disabled={busy}>Save wording</Button>
            </form>
          </details>
        ))}
      </div>
    </>
  );
}
