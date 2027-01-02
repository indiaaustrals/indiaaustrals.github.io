"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Band, H2 } from "@/components/Shell";
import { registrationNotice } from "@/content/registration";
import { contactEmail } from "@/content/site";
import { call, readAll } from "@/lib/supabase";
import {
  messageOf, paymentLabel, refOf, statusLabel, when,
  type Payment, type Registration,
} from "@/lib/portal";
import Gate, { type Access } from "./Gate";
import RegistrationForm, { type Draft } from "./RegistrationForm";
import Requested from "./Requested";
import { Say, Tag } from "./ui";

type Loaded = { open: boolean; reg?: Registration; payment?: Payment };

export default function Portal() {
  return <Gate>{(access) => <Mine access={access} />}</Gate>;
}

const toDraft = (reg?: Registration): Draft => ({
  institution: reg?.institution ?? "",
  country: reg?.country ?? "",
  contact_name: reg?.contact_name ?? "",
  contact_phone: reg?.contact_phone ?? "",
  teams: reg?.teams_requested ?? 1,
  adjudicators: reg?.adjudicators_requested ?? 0,
  observers: reg?.observers_requested ?? 0,
});

const explainStatus: Record<Registration["status"], string> = {
  draft: "Only you can see this. Submit it when it is ready.",
  submitted: "We have your request. We will email you your allocation of slots and an invoice; the dates are on the Registration page.",
  changes_requested: "We need you to change something. Read the message, edit the form below and submit it again.",
  confirmed: "Your place at India Australs 2027 is confirmed.",
  rejected: "We could not accept this registration.",
};

function Mine({ access }: { access: Access }) {
  const [data, setData] = useState<Loaded>();
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = useCallback(async () => {
    try {
      // Organisers can read other people's registrations, so ask for this person's by name.
      const [[settings], [reg]] = await Promise.all([
        readAll<{ registration_open: boolean }>("settings", "id"),
        readAll<Registration>("registrations", "id", { owner_id: access.userId }),
      ]);
      const [payment] = reg ? await readAll<Payment>("payments", "registration_id", { registration_id: reg.id }) : [];
      setData({ open: settings.registration_open, reg, payment });
      setError("");
    } catch (e) {
      setError(messageOf(e));
    }
  }, [access.userId]);

  useEffect(() => { void load(); }, [load]);

  if (!data) return <Band>{error ? <Say error={error} /> : <div role="status">Loading…</div>}</Band>;

  const { reg, open, payment } = data;
  const notice = registrationNotice(open, Date.now());
  const editable = reg ? reg.status === "changes_requested" || (reg.status === "draft" && open) : open;

  const save = async (draft: Draft, submit: boolean) => {
    await call("save_registration", { p: draft, p_submit: submit });
    setOk(submit ? "Submitted. We are emailing you a copy of your reference, and this page always shows where things stand." : "Draft saved.");
    await load();
  };

  return (
    <>
      {reg && (
        <Band tone="cream">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[1.8rem]">{reg.institution || "Your registration"}</h2>
            <Tag strong>{statusLabel[reg.status]}</Tag>
          </div>
          <div className="mt-3 max-w-[60ch] text-[15px] leading-[1.62]">{explainStatus[reg.status]}</div>
          {reg.review_message && (
            <blockquote className="mt-4 max-w-[60ch] whitespace-pre-wrap border-l-2 border-gold bg-paper px-4 py-3 text-left text-[15px]">
              {reg.review_message}
            </blockquote>
          )}
          <dl className="mt-5 grid gap-x-10 gap-y-3 text-[14.5px] sm:grid-cols-3">
            <div><dt className="text-ink/70">Reference</dt><dd className="datum">{refOf(reg)}</dd></div>
            <div><dt className="text-ink/70">Payment</dt><dd>{payment ? paymentLabel[payment.status] : ""}</dd></div>
            {reg.submitted_at && <div><dt className="text-ink/70">Submitted</dt><dd>{when(reg.submitted_at)}</dd></div>}
          </dl>
        </Band>
      )}
      <Band>
        {(error || ok) && <div className="mb-8"><Say error={error} ok={ok} /></div>}
        {editable ? (
          <RegistrationForm key={reg?.id ?? "new"} initial={toDraft(reg)} contactEmail={access.email} onEdit={() => setOk("")} onSave={save} />
        ) : reg && reg.status !== "draft" ? (
          <>
            <H2>What you requested</H2>
            <Requested reg={reg} />
            <div className="mt-6 text-[14.5px]">
              Need to change something? <Link className="border-b border-navy/40" href="/queries/">Send us a query</Link> or write to{" "}
              <a className="border-b border-navy/40" href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Registration ${refOf(reg)}`)}`}>{contactEmail}</a>{" "}
              and we will reopen the form for you.
            </div>
          </>
        ) : (
          <H2 sub={`${notice.note ? `${notice.note}. ` : ""}${reg ? "Your draft is saved, but you cannot submit it while registration is closed." : "You are logged in, and the form appears here when registration opens."}`}>
            {notice.title}
          </H2>
        )}
      </Band>
    </>
  );
}
