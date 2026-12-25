import { PageHead, Band, SubNav, H2, Prose } from "@/components/Shell";
import { asset } from "@/lib/asset";
import { results } from "@/content/circuit";

export const metadata = {
  title: "The Indian Circuit",
  description: "Debating in India: the circuit, its results at major championships, and the hosts of India Australs 2027.",
};

const sections = [
  { id: "circuit", label: "The Circuit" },
  { id: "results", label: "Results" },
  { id: "idl", label: "Indian Debating League" },
  { id: "debsoc", label: "IIT Delhi DebSoc" },
];
const photo = "aspect-[4/3] w-full rounded-[10px] object-cover";

export default function IndianCircuit() {
  return (
    <>
      <PageHead title="The Indian Circuit" lede="Over 100 tournaments a year, an Asian title in 2026, and now a first Australs at home." />
      <SubNav items={sections} />

      <Band id="circuit">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <H2>The Indian Circuit</H2>
            <Prose className="mt-4">
              <p>
                Ten years ago, Indian debating was a handful of university societies running small tournaments. Today the
                circuit hosts over 100 tournaments a year, and the larger ones draw more than a hundred teams.
              </p>
              <p>Indian teams now regularly reach the late rounds of major championships. In 2027, the circuit gets to host one.</p>
            </Prose>
          </div>
          <img src={asset("/img/photos/circuit-1.webp")} alt="Indian debaters with the national flag at an international tournament" className={photo} />
        </div>
      </Band>

      <Band id="results" tone="navy">
        <H2>Results at Major Championships</H2>
        <ul className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((r) => (
            <li key={r.event} className="border-t-2 border-gold pt-3">
              <h3 className="text-[18px]">{r.event}</h3>
              <dl className="mt-2 space-y-2">
                {r.lines.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd className="text-[19px] font-bold text-gold">{v}</dd></div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <img src={asset("/img/photos/circuit-2.webp")} alt="An Indian contingent on stage with the national flag" className="mt-9 aspect-[4/3] w-full rounded-[10px] object-cover sm:aspect-[21/9]" loading="lazy" />
      </Band>

      <Band id="idl">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          <div className="card grid place-items-center !bg-white p-6">
            <img src={asset("/img/brand/idl-logo.webp")} alt="Indian Debating League logo" className="h-auto w-[230px] sm:w-[290px]" loading="lazy" />
          </div>
          <div>
            <H2>Indian Debating League</H2>
            <Prose className="mt-4">
              <p>
                The Indian Debating League (IDL) is India&apos;s largest speech and debating organisation. It has run more than
                150 competitions and partnered with over 30 universities.
              </p>
              <p>
                IDL hosts the Indian qualifiers for the Harvard College Debating Union, Oxford Schools and Cambridge Schools,
                and the Frankenstein Sustainability Debate at IIT Delhi.
              </p>
              <p>It has consistently supported Indian teams at WUDC, and now supports teams at the Asian BP Championship too.</p>
            </Prose>
          </div>
        </div>
      </Band>

      <Band id="debsoc" tone="cream">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <H2>IIT Delhi DebSoc</H2>
            <Prose className="mt-4">
              <p>
                Debating at IIT Delhi goes back to the 1970s. The society has produced debaters, adjudicators and organisers
                across the Indian and international circuits.
              </p>
              <p>
                Its flagship tournament, IITPD, is a three-on-three Asian Parliamentary event that has run for 20 editions.
              </p>
            </Prose>
          </div>
          <img src={asset("/img/photos/debsoc-2.webp")} alt="Members of the IIT Delhi Debating Society in a lecture theatre" className={photo} loading="lazy" />
        </div>
      </Band>
    </>
  );
}
