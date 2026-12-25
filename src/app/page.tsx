import Link from "next/link";
import Hero from "@/components/Hero";
import { asset } from "@/lib/asset";

const pages = [
  { href: "/tournament", title: "The Tournament", text: "What Australs is, how it runs and who is hosting it.", img: "/img/photos/debsoc-2.webp", alt: "Members of the IIT Delhi Debating Society" },
  { href: "/delhi", title: "Delhi", text: "The campus, the hotel, the city and how to get here.", img: "/img/photos/red-fort.webp", alt: "The Red Fort in Delhi under a sunset sky" },
  { href: "/indian-circuit", title: "The Indian Circuit", text: "How debating grew in India, and its results at major championships.", img: "/img/photos/circuit-2.webp", alt: "An Indian contingent on stage with the national flag" },
  { href: "/people", title: "The People", text: "The Chief Adjudicators, the tab team, the Organising Committee and our advisors.", img: "", alt: "" },
];
const cas = ["pranav-kagalkar", "ally-pitt", "sunghyun-park"];

export default function Home() {
  return (
    <>
      <Hero />

      <section className="bg-paper">
        <div className="mx-auto max-w-[1180px] px-5 py-12 lg:py-16">
          <h2 className="max-w-[24ch] text-[clamp(1.5rem,3vw,2rem)] text-navy">Australs Comes to India</h2>
          <p className="mt-3 max-w-[62ch]">
            Australs is the annual debating championship for universities across the Asia Pacific. It has run since
            1975, and in 2027 India hosts it for the first time.
          </p>
          <ul className="mt-7 grid grid-cols-2 gap-3 sm:gap-5">
            {pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="card group flex h-full flex-col overflow-hidden">
                  {p.img ? (
                    <img src={asset(p.img)} alt={p.alt} className="aspect-[4/3] w-full object-cover sm:aspect-[16/9]" />
                  ) : (
                    <span className="grid aspect-[4/3] grid-cols-3 sm:aspect-[16/9]">
                      {cas.map((c) => <img key={c} src={asset(`/img/portraits/${c}.webp`)} alt="" className="h-full min-h-0 w-full object-cover object-top" />)}
                    </span>
                  )}
                  <span className="block px-3 py-3 sm:px-5 sm:py-4">
                    <span className="flex items-center justify-between font-display text-[15px] font-semibold leading-tight text-navy sm:text-[20px]">
                      {p.title} <span aria-hidden="true" className="hidden transition-transform sm:inline duration-150 group-hover:translate-x-1">→</span>
                    </span>
                    <span className="mt-1 hidden sm:block">{p.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
