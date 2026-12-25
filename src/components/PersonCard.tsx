import { asset } from "@/lib/asset";
import type { Person } from "@/content/people";
import { eventBySlug } from "@/content/events";

/** Achievement, competition, year: "Tab Director, Australs 2026" */
const creditLine = (c: Person["credits"][number]) =>
  `${c.role}, ${[c.edition, eventBySlug[c.event]?.name ?? c.event, c.year].filter(Boolean).join(" ")}`;

const flags: Record<string, string> = {
  Australia: "au", Bangladesh: "bd", China: "cn", Colombia: "co", India: "in", Indonesia: "id", Japan: "jp", Macau: "mo", Malaysia: "my",
  Nepal: "np", "New Zealand": "nz", Philippines: "ph", Serbia: "rs", Singapore: "sg", "South Korea": "kr", "Sri Lanka": "lk", USA: "us", Vietnam: "vn",
};

/** A small flag beside each country name. "Malaysia / Singapore" gets both. */
const Country = ({ name }: { name: string }) => (
  <span className="inline-flex flex-wrap items-center gap-x-2.5">
    {name.split(" / ").map((c) => (
      <span key={c} className="inline-flex items-center gap-1.5">
        {flags[c] && <img src={asset(`/img/flags/${flags[c]}.webp`)} alt="" width={20} height={15} className="h-[15px] w-5 rounded-[2px] outline outline-1 outline-ink/15" />}
        {c}
      </span>
    ))}
  </span>
);

const Bio = ({ text }: { text: string }) => (
  <details className="group mt-2">
    <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-2 font-display text-[14.5px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4 [&::-webkit-details-marker]:hidden">
      <span className="group-open:hidden">Read Bio</span><span className="hidden group-open:inline">Close Bio</span>
    </summary>
    <p className="mt-2 text-[16px] text-left leading-[1.55]">{text}</p>
  </details>
);

/** Photo beside the text on a phone, above it on a bigger screen. The bio opens on a tap. */
export default function PersonCard({ p, showRole = true, lead = false }: { p: Person; showRole?: boolean; lead?: boolean }) {
  const advisor = p.group === "advisor";
  const small = advisor ? "w-[76px]" : "w-[104px]";
  if (lead) {
    return (
      <div className="card mx-auto w-full pt-4 text-center sm:max-w-[320px] sm:pt-0 text-ink">
        <img
          src={asset(`/img/portraits/${p.photo}.webp`)}
          alt={p.name}
          loading="lazy"
          className="mx-auto aspect-[4/5] w-[148px] rounded-[8px] object-cover object-top sm:w-full sm:rounded-b-none sm:rounded-t-[9px]"
        />
        <div className="px-5 pb-3 pt-3 sm:py-4">
          <h3 className="text-[22px] leading-tight text-navy sm:text-[25px]">{p.name}</h3>
          <p className="mt-1 font-display text-[17px] font-bold uppercase leading-tight tracking-[0.08em] text-navy sm:text-[19px]">{p.role}</p>
          {p.bio && <Bio text={p.bio} />}
        </div>
      </div>
    );
  }
  return (
    <div className="card flex h-full gap-4 p-3 text-ink sm:flex-col sm:gap-0 sm:p-0">
      <img
        src={asset(`/img/portraits/${p.photo}.webp`)}
        alt={p.name}
        loading="lazy"
        className={`${small} aspect-[4/5] shrink-0 self-start rounded-[8px] object-cover object-top sm:w-full sm:rounded-b-none sm:rounded-t-[9px]`}
      />
      <div className="min-w-0 flex-1 sm:px-4 sm:py-3.5">
        <h3 className="text-[17.5px] leading-tight text-navy">{p.name}</h3>
        {showRole && !advisor && p.role !== "Organising Committee" && <p className="mt-1 text-[15px] font-semibold text-ink/85">{p.role}</p>}
        {p.country && p.group !== "oc" && <p className="mt-1 text-[15px] text-ink/75"><Country name={p.country} /></p>}
        {p.bio && !advisor ? (
          <Bio text={p.bio} />
        ) : (
          <ul className="mt-1.5 space-y-0.5 text-[15px] leading-[1.4]">
            {p.affiliation && <li>{p.affiliation}</li>}
            {p.credits.slice(0, 3).map((c, i) => <li key={i}>{creditLine(c)}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
