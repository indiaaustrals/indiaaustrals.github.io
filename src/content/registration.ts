/**
 * The registration policy: every date and rule on the Register page.
 * `opens` and `closes` also drive the notices on the home page and the portal.
 * They do not open the form: an organiser does that in /admin.
 */
export const rounds = [
  {
    name: "Round 1",
    opens: "2026-12-28T14:00:00+05:30",
    closes: "2027-01-31T23:59:59+05:30",
    opensLabel: "December 28, 2026, 2:00 PM IST",
    closesLabel: "January 31, 2027, 11:59 PM IST",
  },
];

const participant = "54,000";
const observer = "60,000";
export const registrationFee = `${participant} INR per participant`;
export const observerFee = `${observer} INR per observer`;
export const feesInRupees = `₹${participant} per participant and ₹${observer} per observer`;

/** What to tell people now, given whether the form is really open. */
export function registrationNotice(open: boolean, now: number): { title: string; note: string } {
  const running = rounds.find((r) => Date.parse(r.opens) <= now && now <= Date.parse(r.closes));
  if (open) return { title: "Registration is open", note: running ? `${running.name} closes ${running.closesLabel}` : "" };
  if (running) return { title: "Registration opens shortly", note: `${running.name} closes ${running.closesLabel}` };
  const next = rounds.find((r) => now < Date.parse(r.opens));
  if (!next) return { title: "Registration has closed", note: "" };
  return {
    title: next === rounds[0] ? "Registration is not open yet" : "Registration is closed between rounds",
    note: `${next.name} opens ${next.opensLabel}`,
  };
}

type Step = { date: string; phase?: string; title: string; text: string[] };

const portal =
  "The registration portal is on this website. The link is also posted on the India Australs 2027 Facebook page and shared in Asian Debating and other regional Facebook groups. Institutions use it to request the number of teams, adjudicators and observers they wish to send.";
const aida =
  "Institutions must also pay their full AIDA Affiliation Fee at this time. The tournament holds all AIDA monies on trust, as prescribed in the AIDA Constitution.";

export const round1: Step[] = [
  {
    date: rounds[0].opensLabel, phase: "Phase 1", title: "Round 1 of institutional registration opens",
    text: [portal, "Speed is not important. Registering at any time in this period does not affect your likelihood of receiving teams."],
  },
  { date: rounds[0].closesLabel, title: "Round 1 of institutional registration closes", text: [] },
  {
    date: "February 15, 2027", phase: "Phase 2", title: "Allocations and invoices",
    text: ["By this date, every institutional representative is emailed their initial allocation of slots and an invoice. The invoice says how to pay."],
  },
  { date: "March 1, 2027", phase: "Phase 3", title: "AIDA Affiliation Fee due", text: [aida] },
  {
    date: "March 5, 2027", phase: "Phase 4", title: "Re-allocation",
    text: [
      "Once payments for slots are assessed, teams and adjudicators are re-allocated if institutions have dropped spots and it is required.",
      "If institutions drop teams after this point, further teams are offered on a rolling basis. Full payment is then due within 7 days or on March 15, 2027, whichever is sooner.",
    ],
  },
  { date: "Date to be announced", phase: "Phase 5", title: "Individual registration opens", text: ["More information will be posted in April."] },
];

export const teamAllocation = [
  "Every institution registers the number of teams and judges it wants and is able to send. This must be done during the registration period.",
  "When registration closes, a list of registered institutions is generated.",
  "The list is randomised to form the priority list.",
  "Teams are allocated one at a time down the priority list, until every request is satisfied or all available team spots are filled.",
];
export const teamExample = [
  "All institutions receive their first team.",
  "All institutions that requested a second team receive it in order of priority, subject to tournament capacity.",
  "All institutions that requested a third team receive it in order of priority, subject to tournament capacity.",
  "This continues until all requests are satisfied or all available team spots are filled.",
];
export const judgeAllocation = [
  "Every institution registers the number of teams and judges it wants and is able to send. This must be done during the registration period.",
  "When registration closes, a list of registered institutions is generated.",
  "The list is randomised to form the priority list. This is the same priority list as for teams.",
  "N−1 adjudicators are allocated at the same time as teams, in numbers that let institutions meet their N−1 commitments.",
  "Adjudicator spots requested beyond N−1 are allocated one at a time down the priority list, subject to tournament capacity, until every request is satisfied or all available adjudicator spots are filled.",
];

/** Schedule 4 of the AIDA Constitution, as published on October 10, 2026. */
export const schedule4 = [
  [1, 0, 3, 1, 1],
  [2, 1, 7, 2, 3],
  [3, 2, 11, 3, 4],
  [4, 3, 15, 3, 5],
  [5, 4, 19, 3, 7],
  [6, 5, 23, 3, 8],
];
