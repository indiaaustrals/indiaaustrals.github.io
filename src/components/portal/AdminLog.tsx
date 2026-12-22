"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/supabase";
import { when } from "@/lib/portal";
import { H2 } from "@/components/Shell";
import { Say } from "./ui";

type Entry = { id: number; at: string; actor_email: string; action: string; object_type: string; object_id: string; detail: object };

const shown = 200;

export default function AdminLog() {
  const [rows, setRows] = useState<Entry[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    void db().from("audit_log").select("*").order("id", { ascending: false }).limit(shown).then(({ data, error }) => {
      if (error) setError("The log could not be loaded. Reload the page.");
      else setRows(data as Entry[]);
    });
  }, []);

  return (
    <>
      <H2 sub={`The latest ${shown} changes. Nobody can edit or delete them from this site.`}>Audit log</H2>
      <Say error={error} />
      {!rows && !error && <div role="status" className="mt-5">Loading…</div>}
      {rows && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead><tr className="border-b border-ink/35">{["When", "Who", "What", "On", "Detail"].map((h) => <th key={h} className="py-2 pr-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-ink/15 align-top">
                  <td className="whitespace-nowrap py-2 pr-4">{when(r.at)}</td>
                  <td className="py-2 pr-4">{r.actor_email}</td>
                  <td className="py-2 pr-4">{r.action}</td>
                  <td className="py-2 pr-4">{r.object_type} {r.object_id}</td>
                  <td className="datum max-w-[24rem] py-2 text-[12px] [overflow-wrap:anywhere]">{JSON.stringify(r.detail)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
