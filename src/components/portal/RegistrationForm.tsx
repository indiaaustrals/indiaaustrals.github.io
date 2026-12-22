"use client";

import { useEffect, useState } from "react";
import { countries } from "@/content/visa";
import { H2 } from "@/components/Shell";
import { messageOf } from "@/lib/portal";
import { Button, Field, Say } from "./ui";

type Person = { id: string; name: string; email: string };
export type Draft = {
  institution: string;
  country: string;
  contact_name: string;
  contact_phone: string;
  teams: { id: string; name: string; speakers: Person[] }[];
  judges: Person[];
};

const person = (): Person => ({ id: crypto.randomUUID(), name: "", email: "" });
const team = () => ({ id: crypto.randomUUID(), name: "", speakers: [person(), person(), person()] });
// The visa list leaves India out, because Indians do not need one.
const places = [...countries.map((c) => c.name), "India"].sort((a, b) => a.localeCompare(b));

function PersonFields({ label, value, onChange }: { label: string; value: Person; onChange: (p: Person) => void }) {
  return (
    <div className="grid flex-1 gap-3 sm:grid-cols-2">
      <Field label={`${label}: full name`} required maxLength={200} value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} />
      <Field label={`${label}: email (optional)`} type="email" maxLength={254} value={value.email} onChange={(e) => onChange({ ...value, email: e.target.value })} />
    </div>
  );
}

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
  const [draft, setDraft] = useState<Draft>(() => (initial.teams.length ? initial : { ...initial, teams: [team()] }));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (part: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...part }));
    setDirty(true);
    setError("");
    onEdit();
  };
  const setTeam = (i: number, t: Draft["teams"][number]) => change({ teams: draft.teams.map((old, n) => (n === i ? t : old)) });
  const judgesNeeded = Math.max(0, draft.teams.length - 1);

  const save = async (submit: boolean) => {
    setBusy(true);
    setError("");
    try {
      setDirty(false);
      await onSave(draft, submit);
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
      <fieldset disabled={busy} className="space-y-10">
        <section>
          <H2 sub="One person registers all of a university's teams and judges.">Your university</H2>
          <div className="mt-5 grid max-w-3xl gap-4 sm:grid-cols-2">
            <Field label="University" required maxLength={200} value={draft.institution} onChange={(e) => change({ institution: e.target.value })} />
            <Field label="Country" required list="places" maxLength={100} value={draft.country} onChange={(e) => change({ country: e.target.value })} />
            <datalist id="places">{places.map((c) => <option key={c} value={c} />)}</datalist>
            <Field label="Your name" required maxLength={200} autoComplete="name" value={draft.contact_name} onChange={(e) => change({ contact_name: e.target.value })} hint={`We write to you at ${contactEmail}`} />
            <Field label="Phone, with country code (optional)" type="tel" maxLength={40} autoComplete="tel" value={draft.contact_phone} onChange={(e) => change({ contact_phone: e.target.value })} />
          </div>
        </section>

        <section>
          <H2 sub="Three speakers in each. There is no limit on teams.">Teams</H2>
          <div className="mt-5 space-y-6">
            {draft.teams.map((t, i) => (
              <div key={t.id} className="box p-5">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[14rem] flex-1">
                    <Field label={`Team ${i + 1}: name`} required maxLength={120} value={t.name} onChange={(e) => setTeam(i, { ...t, name: e.target.value })} />
                  </div>
                  {draft.teams.length > 1 && (
                    <Button quiet aria-label={`Remove team ${i + 1}`} onClick={() => change({ teams: draft.teams.filter((x) => x.id !== t.id) })}>Remove team</Button>
                  )}
                </div>
                <div className="mt-4 space-y-3">
                  {t.speakers.map((s, n) => (
                    <PersonFields key={s.id} label={`Speaker ${n + 1}`} value={s}
                      onChange={(p) => setTeam(i, { ...t, speakers: t.speakers.map((old) => (old.id === s.id ? p : old)) })} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <Button quiet className="mt-4" onClick={() => change({ teams: [...draft.teams, team()] })}>Add a team</Button>
        </section>

        <section>
          <H2 sub={judgesNeeded === 0
            ? "With one team you do not need to bring a judge, though you may."
            : `One for every team after your first. With ${draft.teams.length} teams you need at least ${judgesNeeded}, and you have ${draft.judges.length}.`}>
            Judges
          </H2>
          <div className="mt-5 space-y-4">
            {draft.judges.map((j, i) => (
              <div key={j.id} className="flex flex-wrap items-end gap-3">
                <PersonFields label={`Judge ${i + 1}`} value={j} onChange={(p) => change({ judges: draft.judges.map((old) => (old.id === j.id ? p : old)) })} />
                <Button quiet aria-label={`Remove judge ${i + 1}`} onClick={() => change({ judges: draft.judges.filter((x) => x.id !== j.id) })}>Remove</Button>
              </div>
            ))}
          </div>
          <Button quiet className="mt-4" onClick={() => change({ judges: [...draft.judges, person()] })}>Add a judge</Button>
        </section>

        <div className="border-t border-ink/15 pt-6">
          <div className="max-w-[60ch] text-[14.5px] leading-[1.62]">
            Once you submit, the form locks while we review it. We can reopen it if something needs to change.
          </div>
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
