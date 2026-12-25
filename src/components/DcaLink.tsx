"use client";

import { useEffect, useState } from "react";
import { dcaCloses, links } from "@/content/site";

/** One line under the Chief Adjudicators. Disappears by itself when applications close. */
export default function DcaLink() {
  const [open, setOpen] = useState(true);
  useEffect(() => setOpen(Date.now() < Date.parse(dcaCloses)), []);
  if (!open) return null;
  return (
    <div className="card mt-5 flex flex-col gap-3 !border-l-[5px] !border-l-gold px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p>Deputy Chief Adjudicator applications are open until <strong>January 10, 2027 at 11:59 PM IST</strong>.</p>
      <a href={links.dcaPortal} target="_blank" rel="noopener noreferrer" className="btn shrink-0">Apply Now</a>
    </div>
  );
}
