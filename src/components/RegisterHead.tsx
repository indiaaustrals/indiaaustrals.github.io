"use client";

import Link from "next/link";
import { observerFee, registrationFee } from "@/content/registration";
import { useRegistration } from "@/lib/useRegistration";
import { PageHead } from "./Shell";

export default function RegisterHead() {
  const { title, note } = useRegistration();
  return (
    <PageHead kicker="Register" title={title}>
      {note && <p className="mt-4 text-left text-[1.0625rem] text-ink/80">{note}</p>}
      <p className="mt-2 text-left text-[1.0625rem] text-ink/80">Registration fee: <strong>{registrationFee}</strong>, <strong>{observerFee}</strong></p>
      <Link href="/portal/" className="mt-6 inline-block bg-navy px-7 py-3 text-[15px] text-cream transition-colors duration-150 hover:bg-ink">
        Register your institution
      </Link>
    </PageHead>
  );
}

/** The one-line version for the strip on the home page. */
export function RegistrationLine() {
  const { title, note } = useRegistration();
  return <span className="block text-left">{note || title}</span>;
}
