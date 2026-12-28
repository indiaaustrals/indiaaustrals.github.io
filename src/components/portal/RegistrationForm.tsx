"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { feesInRupees } from "@/content/registration";
import { countries } from "@/content/visa";
import { H2 } from "@/components/Shell";
import { messageOf } from "@/lib/portal";
import { Button, Field, Say } from "./ui";

export type Draft = {
  institution: string;
  country: string;
  contact_name: string;
  contact_phone: string;
  teams: number;
  adjudicators: number;
  observers: number;
};

// The visa list leaves India out, because Indians do not need one.
const places = [...countries.map((c) => c.name), "India"].sort((a, b) => a.localeCompare(b));

export default function RegistrationForm({
  initial,
  contactEmail,
  onEdit,
  onSave,
}: {
  initial: Draft;
  contactEmail: string;
  onEdit: () => void;
  onSave: (draft: Draft, submit: boolean) => Promise<void>;
}) {
  // Numbers are kept as typed, so a box can be empty while someone is changing it.
  const [draft, setDraft] = useState(() => ({
    ...initial,
    teams: String(initial.teams), adjudicators: String(initial.adjudicators), observers: String(initial.observers),
  }));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const bind = (key: keyof Draft) => ({
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setDraft((d) => ({ ...d, [key]: value }));
      setDirty(true);
      setError("");
      onEdit();
    },
  });
  const needed = Math.max(0, Number(draft.teams) - 1);

  const save = async (submit: boolean) => {
    setBusy(true);
    setError("");
    setDirty(false);
    try {
      await onSave({
        ...draft,
        teams: Number(draft.teams), adjudicators: Number(draft.adjudicators), observers: Number(draft.observers),
      }, submit);
    } catch (e) {
      setDirty(true);
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); void save(true); }}>
      {/* While a save is on its way nothing can be typed, so nothing typed can be lost. */}
      <fieldset disabled={busy} className="max-w-3xl space-y-10">
        <section>
          <H2 sub="One representative registers for the whole institution.">Your institution</H2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Institution" required maxLength={200} {...bind("institution")} />
            <Field label="Country" required list="places" maxLength={100} {...bind("country")} />
            <datalist id="places">{places.map((c) => <option key={c} value={c} />)}</datalist>
            <Field label="Your name" required maxLength={200} autoComplete="name" hint={`We write to you at ${contactEmail}`} {...bind("contact_name")} />
            <Field label="Another way to reach you" required pattern=".*\S.*" title="Such as WhatsApp: +91 98765 43210" maxLength={200} placeholder="WhatsApp: +91 98765 43210"
              hint="WhatsApp, another email, Facebook, Instagram, LinkedIn or similar. Say which one it is." {...bind("contact_phone")} />
          </div>
        </section>

        <section>
          <H2 sub="Ask for what you want and are able to send. We do not need anyone's name yet.">What you are requesting</H2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Field label="Teams" type="number" inputMode="numeric" min={1} max={100} step={1} required hint="Three speakers in each" {...bind("teams")} />
            <Field label="Adjudicators" type="number" inputMode="numeric" min={0} max={200} step={1} required
              hint={needed ? `At least ${needed}: one for every team after your first` : "Not required with one team"} {...bind("adjudicators")} />
            <Field label="Observers" type="number" inputMode="numeric" min={0} max={200} step={1} required {...bind("observers")} />
          </div>
        </section>

        <div className="border-t border-ink/15 pt-6">
          <h3 className="text-[1.3rem] text-navy">Before you submit</h3>
          <ul className="mt-3 max-w-[60ch] list-disc space-y-2 pl-5 marker:text-gold">
            <li>
              This is a request, not a confirmed registration. The number of slots you receive depends on tournament
              capacity. <Link href="/register/#allocation" className="border-b border-navy/40 hover:border-navy">How slots are allocated</Link>.
            </li>
            <li>Registration fees: {feesInRupees}.</li>
            <li>
              Check your details carefully. The form locks once you submit. If something needs to change, contact us and we
              can reopen it.
            </li>
          </ul>
          <Say error={error} />
          <div className="mt-4 flex flex-wrap gap-3">
            <Button type="submit">{busy ? "Saving…" : "Submit registration"}</Button>
            <Button quiet onClick={() => void save(false)}>Save draft</Button>
          </div>
        </div>
      </fieldset>
    </form>
  );
}
