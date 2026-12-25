"use client";

import { useEffect, useState } from "react";
import { rounds } from "@/content/registration";
import { useRegistration } from "@/lib/useRegistration";

const label = (iso: string) =>
  `${new Date(iso).toLocaleString("en-US", { timeZone: "Asia/Kolkata", dateStyle: "long" })} at ${new Date(iso).toLocaleString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" })} IST`;

/** The next registration date that matters: the open round's closing, or the next round's opening. */
function next(now: number) {
  for (const r of rounds) {
    if (now < Date.parse(r.opens)) return { title: `${r.name} Registration Opens In`, at: r.opens, running: false };
    if (now < Date.parse(r.closes)) return { title: `${r.name} Closes In`, running: true, at: r.closes };
  }
  return null;
}

export default function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const { open } = useRegistration();
  const n = now === null ? null : next(now);
  if (now !== null && !n) return <p className="font-display text-gold">Registration Has Closed</p>;
  const left = n && now ? Math.max(0, Math.floor((Date.parse(n.at) - now) / 1000)) : null;
  const parts = [["Days", 86400, 1e9], ["Hours", 3600, 24], ["Minutes", 60, 60], ["Seconds", 1, 60]] as const;
  return (
    <div>
      <p className="font-display text-[15px] font-semibold tracking-[0.06em] text-gold sm:text-[17px]">{n?.title ?? "Round 1"}</p>
      <div className="mt-2 flex justify-center gap-5 sm:gap-9">
        {parts.map(([k, unit, mod]) => (
          <div key={k} className="min-w-[3.4rem]">
            <div className="text-[2.1rem] font-bold leading-none tabular-nums text-gold sm:text-[2.7rem]">
              {left === null ? "–" : String(Math.floor(left / unit) % mod).padStart(2, "0")}
            </div>
            <div className="mt-1.5 text-[13.5px]">{k}</div>
          </div>
        ))}
      </div>
      <p className="mt-3 min-h-[1.6em] text-[16px]">{n && (n.running && !open ? `Registration opens shortly. Closes ${label(n.at)}` : label(n.at))}</p>
    </div>
  );
}
