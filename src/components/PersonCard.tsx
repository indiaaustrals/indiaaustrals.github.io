import { asset } from "@/lib/asset";
import type { Person } from "@/content/people";
import { eventBySlug } from "@/content/events";

/** "Tab Director, 2026 Australs" */
const creditLine = (c: Person["credits"][number]) =>
  `${c.role}, ${[c.year, c.edition, eventBySlug[c.event]?.name ?? c.event].filter(Boolean).join(" ")}`;

/** Photo beside the text on a phone, above it on a bigger screen. The bio opens on a tap. */
export default function PersonCard({ p, showRole = true }: { p: Person; showRole?: boolean }) {
  const advisor = p.group === "advisor";
  const small = advisor ? "w-[76px]" : "w-[104px]";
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
        <p className="mt-1 text-[15px] text-ink/75">{[showRole && !advisor && p.role !== "Organising Committee" && p.role, p.country].filter(Boolean).join(" · ")}</p>
        {p.bio && !advisor ? (
          <details className="group mt-2">
            <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-2 font-display text-[14.5px] font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Read Bio</span><span className="hidden group-open:inline">Close Bio</span>
            </summary>
            <p className="mt-2 text-[16px] leading-[1.55]">{p.bio}</p>
          </details>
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
