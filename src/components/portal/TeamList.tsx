import type { Participant, Team } from "@/lib/portal";

const Person = ({ p }: { p: Participant }) => (
  <li className="text-left [overflow-wrap:anywhere]">
    {p.name || "No name yet"}
    {p.email && <span className="text-ink/70"> · {p.email}</span>}
  </li>
);

/** Teams and judges, read only. Both lists arrive already in order. */
export default function TeamList({ teams, people }: { teams: Team[]; people: Participant[] }) {
  const judges = people.filter((p) => p.kind === "judge");
  return (
    <div className="mt-5 grid gap-x-10 gap-y-6 text-[14.5px] sm:grid-cols-2">
      {teams.map((t) => (
        <div key={t.id}>
          <h3 className="text-[1.15rem]">{t.name || "Unnamed team"}</h3>
          <ul className="mt-1.5 space-y-1">
            {people.filter((p) => p.team_id === t.id).map((p) => <Person key={p.id} p={p} />)}
          </ul>
        </div>
      ))}
      <div>
        <h3 className="text-[1.15rem]">Judges</h3>
        <ul className="mt-1.5 space-y-1">
          {judges.length ? judges.map((p) => <Person key={p.id} p={p} />) : <li>None</li>}
        </ul>
      </div>
    </div>
  );
}
