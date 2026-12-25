import { PageHead, Band, H2, SubNav } from "@/components/Shell";
import DcaLink from "@/components/DcaLink";
import PersonCard from "@/components/PersonCard";
import RouteMap from "@/components/RouteMap";
import { people, regions } from "@/content/people";

export const metadata = { title: "The People" };

const by = (g: string) => people.filter((p) => p.group === g);
const sections = [
  { id: "cas", label: "Chief Adjudicators" },
  { id: "tab", label: "Tab Team" },
  { id: "oc", label: "Organising Committee" },
  { id: "advisors", label: "Advisors" },
];

const Grid = ({ list, cols, showRole }: { list: typeof people; cols: string; showRole?: boolean }) => (
  <ul className={`mt-6 grid gap-4 sm:grid-cols-2 ${cols}`}>
    {list.map((p) => <li key={p.slug}><PersonCard p={p} showRole={showRole} /></li>)}
  </ul>
);

export default function People() {
  return (
    <>
      <PageHead title="The People" lede="Meet the people organising and judging India Australs 2027." />
      <SubNav items={sections} />

      <Band id="cas">
        <H2>Chief Adjudicators</H2>
        <Grid list={by("cap")} cols="lg:grid-cols-3" showRole={false} />
        <DcaLink />
      </Band>

      <Band id="tab" tone="cream">
        <H2>Tab Team</H2>
        <Grid list={by("tab")} cols="lg:grid-cols-4" />
      </Band>

      <Band id="oc">
        <H2>Organising Committee</H2>
        <Grid list={by("oc")} cols="lg:grid-cols-4" />
        <h2 className="mt-11 text-[clamp(1.45rem,3vw,1.95rem)] text-navy">Senior Advisors</h2>
        <Grid list={by("senior")} cols="lg:grid-cols-4" showRole={false} />
      </Band>

      <Band id="advisors" tone="navy">
        <H2 sub="Our network spans 18 countries and five regions, with 19 advisors on board. You can register regardless of whether we have an advisor in your country.">
          Our Advisors
        </H2>
        <div className="mt-6"><RouteMap /></div>
      </Band>

      <Band tone="cream">
        <div className="space-y-9">
          {regions.map((r) => (
            <div key={r}>
              <h3 className="text-[20px] text-navy">{r}</h3>
              <Grid list={people.filter((p) => p.group === "advisor" && p.region === r)} cols="lg:grid-cols-5" />
            </div>
          ))}
        </div>
      </Band>
    </>
  );
}
