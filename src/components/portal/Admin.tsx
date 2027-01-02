"use client";

import { useState } from "react";
import { Band, H2 } from "@/components/Shell";
import Gate, { type Access } from "./Gate";
import AdminRegistrations from "./AdminRegistrations";
import AdminQueries from "./AdminQueries";
import AdminMembers from "./AdminMembers";
import AdminEmails from "./AdminEmails";
import AdminLog from "./AdminLog";

export default function Admin() {
  return <Gate>{(access) => <Console access={access} />}</Gate>;
}

const tabs = [
  { key: "registrations", label: "Registrations", needs: "registrations.read", View: AdminRegistrations },
  // Anyone with a role can be assigned queries; the database shows them only their own.
  { key: "queries", label: "Queries", needs: "staff", View: AdminQueries },
  { key: "members", label: "Members and roles", needs: "members.read", View: AdminMembers },
  { key: "emails", label: "Emails", needs: "emails.manage", View: AdminEmails },
  { key: "log", label: "Audit log", needs: "audit.read", View: AdminLog },
];

function Console({ access }: { access: Access }) {
  const mine = tabs.filter((t) => (t.needs === "staff" ? access.staff : access.can(t.needs)));
  const [key, setKey] = useState(mine[0]?.key);
  const tab = mine.find((t) => t.key === key);

  if (!tab) {
    return (
      <Band>
        <H2 sub={`${access.email} has no role that opens this page. If it should, ask a Super Admin to add one.`}>
          This page is for organisers
        </H2>
      </Band>
    );
  }
  return (
    <Band>
      <div className="mb-7 flex flex-wrap gap-2" role="group" aria-label="Section">
        {mine.map((t) => (
          <button key={t.key} type="button" className="chip" aria-pressed={t.key === tab.key} onClick={() => setKey(t.key)}>
            {t.label}
          </button>
        ))}
      </div>
      <tab.View access={access} />
    </Band>
  );
}
