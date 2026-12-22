"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { portalLive, supabaseKey, supabaseUrl } from "@/lib/portal";
import { PageHead } from "./Shell";

/** The top of the Register page. It says "not open" until the database says otherwise. */
export default function RegisterHead() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!portalLive) return;
    // One plain request, so this public page does not carry the whole database library.
    fetch(`${supabaseUrl}/rest/v1/settings?select=registration_open`, { headers: { apikey: supabaseKey } })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: { registration_open: boolean }[]) => setOpen(rows[0]?.registration_open === true))
      .catch(() => {});
  }, []);

  return (
    <PageHead kicker="Register" title={open ? "Registration is open" : "Registration is not open yet"}>
      {open && (
        <Link href="/portal/" className="mt-6 inline-block bg-navy px-6 py-2.5 text-[15px] text-cream transition-colors duration-150 hover:bg-ink">
          Register your university
        </Link>
      )}
    </PageHead>
  );
}
