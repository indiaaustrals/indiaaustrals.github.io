import { Band, SubNav, H2, Prose, Fold, Out } from "@/components/Shell";
import Questions from "@/components/Questions";
import RegisterHead from "@/components/RegisterHead";
import { contactEmail, links } from "@/content/site";
import { judgeAllocation, round1, schedule4, teamAllocation, teamExample } from "@/content/registration";
import { softEmail } from "@/lib/softEmail";

export const metadata = {
  title: "Registration",
  description: "Registration for India Australs 2027: dates, fee, how slots are allocated, eligibility and the affirmative action requirement.",
};

const sections = [
  { id: "round-1", label: "Round 1" },
  { id: "allocation", label: "Round 1 Allocation" },
  { id: "eligibility", label: "Eligibility" },
  { id: "affirmative-action", label: "Affirmative Action" },
  { id: "questions", label: "Questions" },
];

function Timeline({ steps }: { steps: typeof round1 }) {
  return (
    <ol className="mt-6 max-w-[820px] border-l-2 border-gold">
      {steps.map((s) => (
        <li key={s.date + s.title} className="relative pb-7 pl-6 last:pb-0">
          <span aria-hidden="true" className="absolute -left-[8px] top-[7px] h-3.5 w-3.5 rounded-full border-2 border-gold bg-navy" />
          <p className="font-bold text-navy">{s.date}</p>
          <h3 className="mt-0.5 text-[18px]">{s.title}</h3>
          {s.text.map((t) => <p key={t} className="mt-1.5 max-w-[66ch] text-[16.5px]">{t}</p>)}
        </li>
      ))}
    </ol>
  );
}

const Steps = ({ items }: { items: string[] }) => (
  <ol className="list-decimal space-y-2 pl-5 marker:font-bold marker:text-navy">
    {items.map((t) => <li key={t} className="pl-1">{t}</li>)}
  </ol>
);

export default function Register() {
  return (
    <>
      <RegisterHead />
      <SubNav items={sections} />

      <Band id="round-1">
        <H2 sub="One representative registers for the whole institution.">Round 1</H2>
        <Timeline steps={round1} />
      </Band>

      <Band id="allocation" tone="cream">
        <H2 sub="Registering early does not improve your chances. Round 1 slots are allocated by a random priority list.">How Round 1 Slots Are Allocated</H2>
        <div className="mt-6 max-w-[820px] space-y-3">
          <Fold title="Team Slots">
            <Steps items={teamAllocation} />
            <p className="mt-5 font-bold">In practice:</p>
            <ul className="mt-1.5 list-disc space-y-2 pl-5 marker:text-gold">{teamExample.map((t) => <li key={t} className="pl-1">{t}</li>)}</ul>
          </Fold>
          <Fold title="Adjudicator Slots"><Steps items={judgeAllocation} /></Fold>
        </div>
      </Band>

      <Band id="eligibility">
        <H2>Eligibility</H2>
        <Prose className="mt-4">
          <p>
            Every university in the Asia Pacific may register. Teams of three represent their university. You do not need to
            have debated at Australs before, and there is no qualifying tournament.
          </p>
          <p>
            You may request as many teams as you are able to send. How many you receive depends on tournament capacity and the
            allocation above.
          </p>
          <p>
            Under the <strong>N−1</strong> rule, an institution must bring one adjudicator fewer than its number of teams (
            <a href={links.constitution} target="_blank" rel="noopener noreferrer">AIDA Constitution</a>, Article 24).
          </p>
          <p>
            You can also come as an <strong>invited adjudicator</strong>, without a team. Anyone in the world can apply, and
            applications open soon. The Chief Adjudication Panel picks the invited adjudicators and decides how much of their
            costs we cover.
          </p>
          <p>Not sure if your university can enter? Write to <a href={`mailto:${contactEmail}`}>{softEmail(contactEmail)}</a>.</p>
        </Prose>
      </Band>

      <Band id="affirmative-action" tone="cream">
        <H2 sub="Article 23 of the AIDA Constitution applies to every contingent of more than one person.">Affirmative Action Requirement</H2>
        <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div>
            <p className="font-bold">At least one third, rounded up, of each of these must be non cis-male:</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-gold">
              <li>your whole contingent (debaters and adjudicators)</li>
              <li>the debaters in your first three teams</li>
              <li>the debaters across all your teams</li>
            </ul>
            <p className="mt-4">
              Independent adjudicators do not count towards the size of your contingent. If the requirement is not met, all of
              your teams and adjudicators are ineligible for the finals series, unless AIDA Council decides otherwise.
            </p>
          </div>
          <div className="card self-start overflow-x-auto px-4 py-3">
            <table className="w-full text-[15.5px] tabular-nums">
              <caption className="pb-2 text-left font-display text-[16px] font-semibold text-navy">Numbers Required (Schedule 4)</caption>
              <thead>
                <tr className="border-b-2 border-gold text-left align-bottom">
                  {["Teams", "Judges", "Total people", "Non cis-male debaters", "Non cis-male in total"].map((h) => <th key={h} scope="col" className="py-2 pr-1.5 text-[13px] leading-tight">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {schedule4.map((r) => <tr key={r[0]} className="border-b border-navy/15 last:border-0">{r.map((v, i) => <td key={i} className="py-1.5">{v}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-6 max-w-[820px]">
          <Fold title="When Council May Grant an Exemption">
            <ul className="list-disc space-y-2 pl-5 marker:text-gold">
              <li>Your debating association is so small that the requirement would be difficult to apply.</li>
              <li>Your association is relatively new to debating tournaments.</li>
              <li>Your association had inadequate notice of the requirement. Setting it out on this page during registration counts as notice to every association.</li>
              <li>Someone in your contingent pulled out just before the tournament because of extreme, unforeseeable or emergency circumstances.</li>
            </ul>
            <p className="mt-4">
              If your association is small or new, tell the AIDA Executive at least 14 days before the tournament that you
              cannot meet the requirement. Universities that do not admit female or non cis-male students are not bound by it.
            </p>
          </Fold>
          <div className="mt-5"><Out href={links.constitution}>Read the Constitution</Out></div>
        </div>
      </Band>

      <Band id="questions">
        <H2>Raising Queries</H2>
        <Questions />
      </Band>
    </>
  );
}
