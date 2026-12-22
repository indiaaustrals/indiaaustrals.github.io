import { Band, SubNav, H2, Prose } from "@/components/Shell";
import RegisterHead from "@/components/RegisterHead";
import { contactEmail } from "@/content/site";
import { judgeAllocation, registrationFee, round1, round2, teamAllocation, teamExample } from "@/content/registration";
import { softEmail } from "@/lib/softEmail";

export const metadata = {
  title: "Register",
  description:
    "Registration for India Australs 2027: the dates for both rounds, the fee, how teams and judges are allocated, refunds and who can enter.",
};

const sections = [
  { id: "round-1", label: "Round 1" },
  { id: "allocation", label: "Round 1 allocation" },
  { id: "round-2", label: "Round 2" },
  { id: "fee", label: "Fee and refunds" },
  { id: "who", label: "Who can enter" },
  { id: "judges", label: "Judges" },
];

function Timeline({ steps }: { steps: typeof round1 }) {
  return (
    <ol className="mt-7 border-t border-ink/15">
      {steps.map((s) => (
        <li key={s.date + s.title} className="grid gap-x-8 gap-y-1.5 border-b border-ink/15 py-5 text-left sm:grid-cols-[15rem_1fr]">
          <div>
            <div className="text-[15px] font-medium text-navy">{s.date}</div>
            {s.phase && <div className="text-[13.5px] text-ink/70">{s.phase}</div>}
          </div>
          <div className="max-w-[68ch]">
            <h3 className="text-[1.25rem]">{s.title}</h3>
            {s.text.map((t) => <p key={t} className="mt-2 text-[14.5px] leading-[1.66] text-ink/82">{t}</p>)}
          </div>
        </li>
      ))}
    </ol>
  );
}

const Steps = ({ items }: { items: string[] }) => (
  <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-[1.66] marker:text-navy">
    {items.map((t) => <li key={t} className="pl-1.5 text-left">{t}</li>)}
  </ol>
);

export default function Register() {
  return (
    <>
      <RegisterHead />
      <SubNav items={sections} />

      <Band id="round-1">
        <H2 sub="One representative registers for the whole institution.">Round 1 timeline</H2>
        <Timeline steps={round1} />
      </Band>

      <Band id="allocation" tone="cream">
        <H2>How Round 1 slots are allocated</H2>
        <div className="mt-7 grid gap-x-14 gap-y-10 lg:grid-cols-2">
          <div>
            <h3 className="text-[1.4rem]">Teams</h3>
            <Steps items={teamAllocation} />
            <div className="mt-5 border-l-2 border-gold pl-4">
              <div className="text-[14.5px] font-medium">In practice</div>
              <ul className="mt-2 space-y-2 text-[14.5px] leading-[1.66]">
                {teamExample.map((t) => <li key={t} className="text-left">{t}</li>)}
              </ul>
            </div>
          </div>
          <div>
            <h3 className="text-[1.4rem]">Judges</h3>
            <Steps items={judgeAllocation} />
          </div>
        </div>
      </Band>

      <Band id="round-2">
        <H2>Round 2 timeline</H2>
        <Timeline steps={round2} />
        <h3 className="mt-9 text-[1.4rem]">How Round 2 slots are allocated</h3>
        <Prose className="mt-3">
          <p>
            All team and judge slots in Round 2 are granted on a first-come, first-served basis.
            Institutions must make sure they still meet the N&minus;1 requirement when they register for
            additional slots.
          </p>
        </Prose>
      </Band>

      <Band id="fee" tone="navy">
        <H2>Registration fee</H2>
        <p className="mt-4 max-w-[68ch] text-[15.5px] leading-[1.72] text-cream/90">
          The registration fee is exactly <strong>{registrationFee}</strong>.
        </p>
        <h3 className="mt-8 text-[1.4rem]">No refunds for unused slots</h3>
        <p className="mt-4 max-w-[68ch] text-[15.5px] leading-[1.72] text-cream/90">
          No refunds will be offered at any stage of the registration process under any circumstance.
          All payments are final. This applies to both the Round 1 and Round 2 registration periods.
        </p>
      </Band>

      <Band id="who" tone="cream">
        <H2 sub="Every university in the Asia Pacific may register. Historically that has meant Australia, New Zealand and the rest of Asia.">
          Eligibility
        </H2>
        <div className="mt-7 max-w-[68ch]">
          <Prose>
            <p>
              Teams of three represent their university. You do not need to have debated at Australs
              before, and there is no qualifying tournament.
            </p>
            <p>
              You may request as many teams as you are able to send. How many you receive depends on
              tournament capacity and the allocation above.
            </p>
            <p>
              Not sure if your university can enter? Write to us at{" "}
              <a href={`mailto:${contactEmail}`}>{softEmail(contactEmail)}</a>.
            </p>
          </Prose>
        </div>
      </Band>

      <Band id="judges">
        <div className="max-w-[68ch]">
          <H2 sub="Each university brings judges with its teams.">Judges</H2>
          <Prose className="mt-6">
            <p>
              The rule is <strong>N&minus;1</strong>: a university brings one judge for every
              team after its first. Two teams means one judge, three teams means two.
            </p>
            <p>
              You can also come as an <strong>invited adjudicator</strong>, without a team. Anyone
              in the world can apply, and applications open soon. The Chief Adjudication Panel picks the
              invited adjudicators and decides how much of their costs we cover.
            </p>
          </Prose>
        </div>
      </Band>
    </>
  );
}
