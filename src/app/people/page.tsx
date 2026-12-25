import { PageHead, Band, SubNav } from "@/components/Shell";
import DcaLink from "@/components/DcaLink";
import PersonCard from "@/components/PersonCard";
import { people, regions } from "@/content/people";

export const metadata = { title: "The People" };

const regionId = (r: string) => r.toLowerCase().replaceAll(" ", "-");
const isLead = (p: (typeof people)[number]) => p.role === "Convenor";
const by = (g: string) => people.filter((p) => p.group === g);
const sections = [
  { id: "cas", label: "Chief Adjudicators" },
  { id: "tab", label: "Tab Team" },
  { id: "oc", label: "Organising Committee" },
  { id: "advisors", label: "Advisors" },
];

const width = {
  3: "lg:w-[calc((100%-2rem)/3)]",
  4: "lg:w-[calc((100%-3rem)/4)]",
  5: "lg:w-[calc((100%-4rem)/5)]",
};

/** Rows of 3, 4 or 5 on a big screen. A short row sits in the centre. */
const Grid = ({ list, across, showRole }: { list: typeof people; across: 3 | 4 | 5; showRole?: boolean }) => (
  <ul className="mt-5 flex flex-wrap justify-center gap-4">
    {list.map((p) => (
      <li key={p.slug} className={`w-full sm:w-[calc((100%-1rem)/2)] ${width[across]}`}><PersonCard p={p} showRole={showRole} /></li>
    ))}
  </ul>
);

const Title = ({ children }: { children: string }) => (
  <h2 className="text-center text-[clamp(1.45rem,3vw,1.95rem)] text-navy">{children}</h2>
);

export default function People() {
  return (
    <>
      <PageHead title="The People" lede="Meet the people organising and judging India Australs 2027." />
      <SubNav items={sections} />

      <Band id="cas">
        <Title>Chief Adjudicators</Title>
        <Grid list={by("cap")} across={3} showRole={false} />
        <DcaLink />
      </Band>

      <Band id="tab" tone="cream">
        <Title>Tab Team</Title>
        <Grid across={4} list={by("tab")} />
      </Band>

      <Band id="oc">
        <Title>Organising Committee</Title>
        <div className="mt-6">{by("oc").filter(isLead).map((p) => <PersonCard key={p.slug} p={p} lead />)}</div>
        <Grid across={4} list={by("oc").filter((p) => !isLead(p))} />
        <div className="mt-11"><Title>Senior Advisors</Title></div>
        <Grid across={4} list={by("senior")} showRole={false} />
      </Band>

      <Band id="advisors" tone="cream">
        <Title>Our Advisors</Title>
        <p className="mx-auto mt-2.5 max-w-[62ch] text-center">
          Our network spans 18 countries and five regions, with 19 advisors on board. You can register regardless of whether we have an
          advisor in your country.
        </p>
        <nav aria-label="Advisors by region" className="mt-5 flex flex-wrap justify-center gap-2">
          {regions.map((r) => (
            <a key={r} href={`#${regionId(r)}`} className="inline-flex min-h-11 items-center rounded-full border border-navy/30 bg-paper px-4 font-display text-[14.5px] font-semibold text-navy transition-colors hover:bg-navy hover:text-paper">
              {r}
            </a>
          ))}
        </nav>
        <div className="mt-9 space-y-9">
          {regions.map((r) => (
            <div key={r} id={regionId(r)} className="scroll-mt-28">
              <h3 className="text-center text-[20px] text-navy">{r}</h3>
              <Grid list={people.filter((p) => p.group === "advisor" && p.region === r)} across={5} />
            </div>
          ))}
        </div>
      </Band>
    </>
  );
}
