import Link from "next/link";
import { PageHead, Band, SubNav, H2, Prose, Out } from "@/components/Shell";
import { asset } from "@/lib/asset";
import { links } from "@/content/site";
import { coverage } from "@/content/media";

export const metadata = {
  title: "The Tournament",
  description: "What Australs is, who is hosting it in 2027, AIDA and its constitution, and media coverage.",
};

const sections = [
  { id: "about", label: "Australs" },
  { id: "aida", label: "AIDA" },
  { id: "hosts", label: "Hosts" },
  { id: "logo", label: "Our Logo" },
  { id: "media", label: "In the Media" },
];

const hosts = [
  { id: "idl", name: "Indian Debating League", logo: "idl-logo", text: "Runs debating programmes and tournaments for students across India." },
  { id: "debsoc", name: "IIT Delhi Debating Society", logo: "debsoc-logo", text: "Hosts the tournament on its home campus in Hauz Khas." },
];

export default function Tournament() {
  return (
    <>
      <PageHead title="The Tournament" lede="Australs is the annual debating championship for universities across the Asia Pacific. In 2027, India hosts it for the first time." />
      <SubNav items={sections} />

      <Band id="about">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div>
            <H2>About Australs</H2>
            <Prose className="mt-4">
              <p>
                The Australasian Intervarsity Debating Championships, or Australs, began in 1975. It is the world&apos;s
                second largest debating tournament, after the World Universities Debating Championship (WUDC).
              </p>
              <p>
                Every team debates eight preliminary rounds. The best teams go on to the knockout rounds, which lead to the
                Grand Final.
              </p>
              <p>
                Australs is governed by the Australasian Intervarsity Debating Association (AIDA).
                You can read the{" "}
                <a href="https://docs.google.com/document/d/10iUDk9MlmZr7GrZjU7bqsHeB2FUF3JiN8cTeuEvQFDU/preview" target="_blank" rel="noopener noreferrer">
                  <strong>AIDA Constitution</strong>
                </a>{" "}
                here.
              </p>
            </Prose>
          </div>
          <img src={asset("/img/photos/debsoc-1.webp")} alt="Members of the IIT Delhi Debating Society on stage" className="aspect-[16/10] w-full rounded-[10px] object-cover" />
        </div>
      </Band>

      <Band id="aida" tone="cream">
        <div className="card flex flex-col items-center gap-6 px-6 py-8 text-center sm:flex-row sm:gap-10 sm:px-10 sm:text-left">
          <img src={asset("/img/brand/aida.webp")} alt="AIDA logo" width={160} height={158} className="w-[132px] shrink-0 sm:w-[160px]" />
          <div>
            <H2>AIDA</H2>
            <p className="mt-2.5 max-w-[56ch]">
              Australs is run under the Australasian Intervarsity Debating Association (AIDA). Its constitution sets the rules
              for the championship, and its member universities vote on them at Council.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Out href={links.aida} className="btn">AIDA Website</Out>
              <Out href={links.constitution}>Read the Constitution</Out>
            </div>
          </div>
        </div>
      </Band>

      <Band id="hosts">
        <H2>Hosts</H2>
        <ul className="mt-6 grid gap-4 lg:grid-cols-2">
          {hosts.map((h) => (
            <li key={h.id}>
              <Link href={`/indian-circuit/#${h.id}`} className="card group flex h-full items-center gap-5 p-5">
                <span className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-white">
                  <img src={asset(`/img/brand/${h.logo}.webp`)} alt="" className={"h-full w-full object-contain p-1"} />
                </span>
                <span>
                  <span className="block font-display text-[18px] font-semibold leading-tight text-navy group-hover:underline">{h.name}</span>
                  <span className="mt-1.5 block">{h.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Band>

      <Band id="logo" tone="navy">
        <div className="flex flex-col items-center gap-8 text-center sm:flex-row sm:gap-14 sm:text-left">
          <img src={asset("/img/brand/logo.webp")} alt="The India Australs 2027 logo: a cream tiger with navy stars, leaping" width={900} height={823} className="h-auto w-[210px] shrink-0 sm:w-[250px]" loading="lazy" />
          <div>
            <H2>Our Logo</H2>
            <div className="mt-3 max-w-[60ch] space-y-3.5">
              <p>
                India&apos;s national animal, the tiger, runs forward while its head turns back, honouring the distance covered
                without losing the pace of what&apos;s still ahead.
              </p>
              <p>
                Its body bears the insignia of AIDA, as we carry the values and aspirations of the AustralAsian debating
                community with us.
              </p>
              <p>This leap carries the weight of everything it took to get here, and everything we&apos;re about to do next.</p>
            </div>
          </div>
        </div>
      </Band>

      <Band id="media" tone="cream">
        <H2>In the Media</H2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coverage.map((c) => (
            <li key={c.url}>
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="card group flex h-full flex-col overflow-hidden">
                {c.photo ? (
                  <img src={asset(`/img/media/${c.photo}.webp`)} alt={`Picture from the ${c.outlet} article`} className="h-28 w-full object-cover" loading="lazy" />
                ) : (
                  <span className={`grid h-28 place-items-center px-6 ${c.dark ? "bg-navy" : "bg-white"}`}>
                    <img src={asset(`/img/media/${c.logo}.webp`)} alt={`${c.outlet} logo`} className="max-h-16 max-w-full object-contain" loading="lazy" />
                  </span>
                )}
                <span className="flex flex-1 flex-col border-t border-navy/15 px-5 py-4">
                  <span className="font-display text-[16.5px] font-semibold leading-snug text-navy group-hover:underline">{c.outlet} <span aria-hidden="true">↗</span></span>
                  <span className="mt-1.5 block">{c.headline}</span>
                  {c.date && <span className="mt-auto block pt-2 text-[15px] text-ink/70">{c.date}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Band>
    </>
  );
}
