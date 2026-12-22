/**
 * Where the registration database lives. Both values are public by design:
 * what a person may see or change is decided inside the database.
 * With neither set, the site builds as before and the portal stays hidden.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const portalLive = supabaseUrl !== "" && supabaseKey !== "";

export type Status = "draft" | "submitted" | "changes_requested" | "confirmed" | "rejected";
export type PaymentStatus = "unpaid" | "received" | "verified";

export type Registration = {
  id: string;
  number: number;
  owner_id: string;
  status: Status;
  institution: string;
  country: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  review_message: string;
  submitted_at: string | null;
};
export type Team = { id: string; registration_id: string; position: number; name: string };
export type Participant = {
  id: string;
  registration_id: string;
  kind: "speaker" | "judge";
  team_id: string | null;
  position: number;
  name: string;
  email: string;
};
export type Payment = {
  registration_id: string;
  status: PaymentStatus;
  amount: number | null;
  currency: string | null;
  reference: string;
};

export const statusLabel: Record<Status, string> = {
  draft: "Draft",
  submitted: "Submitted",
  changes_requested: "Changes needed",
  confirmed: "Confirmed",
  rejected: "Rejected",
};
export const paymentLabel: Record<PaymentStatus, string> = {
  unpaid: "Not received",
  received: "Received, being checked",
  verified: "Verified",
};

export const refOf = (r: { number: number }) => `IA27-${String(r.number).padStart(3, "0")}`;
export const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "";
export const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;
export const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e));
