"use client";

import Link from "next/link";
import { observerFee, registrationFee } from "@/content/registration";
import { useRegistration } from "@/lib/useRegistration";
import { PageHead } from "./Shell";

export default function RegisterHead() {
  const { title, note } = useRegistration();
  return (
    <PageHead title="Registration">
      <p className="mt-5">Registration Fee</p>
      <p className="font-display text-[clamp(1.4rem,4.6vw,2.1rem)] font-semibold leading-tight">{registrationFee}</p>
      <p className="mt-1.5">{observerFee}</p>
      <p className="mt-5 text-[19px] font-bold">{title}</p>
      {note && <p className="mt-0.5">{note}</p>}
      <Link href="/portal/" className="btn btn-gold mt-6">Register Your Institution</Link>
    </PageHead>
  );
}
