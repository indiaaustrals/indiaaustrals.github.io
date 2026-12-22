"use client";

import { useEffect, useState } from "react";
import { registrationNotice, rounds } from "@/content/registration";
import { portalLive, supabaseKey, supabaseUrl } from "./portal";

/** Whether registration is open, and what to say about it. Until the page has asked, it gives the first opening date. */
export function useRegistration() {
  const [notice, setNotice] = useState({ open: false, ...registrationNotice(false, Date.parse(rounds[0].opens) - 1) });

  useEffect(() => {
    const show = (open: boolean) => setNotice({ open, ...registrationNotice(open, Date.now()) });
    show(false);
    if (!portalLive) return;
    // One plain request, so public pages do not carry the whole database library.
    fetch(`${supabaseUrl}/rest/v1/settings?select=registration_open`, { headers: { apikey: supabaseKey } })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: { registration_open: boolean }[]) => show(rows[0]?.registration_open === true))
      .catch(() => {});
  }, []);

  return notice;
}
