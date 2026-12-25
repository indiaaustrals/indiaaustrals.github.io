import { asset } from "@/lib/asset";

const tex = (f: string) => ({ "--tex": `url(${asset(`/img/brand/${f}.jpg`)})` }) as React.CSSProperties;

export function PageHead({ title, lede, image, imageAlt = "", children }: {
  title: string;
  lede?: string;
  /** Optional photo beside the title. */
  image?: string;
  imageAlt?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="map-navy on-navy border-b-[6px] border-cream text-cream" style={tex("texture-blue")}>
      <div className={`mx-auto max-w-[1180px] px-5 py-10 lg:py-14 ${image ? "grid items-center gap-7 sm:grid-cols-[1fr_minmax(0,460px)] sm:gap-12 lg:!py-10" : ""}`}>
        <div>
          <h1 className="text-[clamp(1.85rem,5vw,2.9rem)] text-gold">{title}</h1>
          {lede && <p className="mt-3 max-w-[60ch] text-[18px] leading-[1.6]">{lede}</p>}
          {children}
        </div>
        {image && <img src={asset(image)} alt={imageAlt} className="aspect-[6/5] w-full rounded-[10px] object-cover" />}
      </div>
    </div>
  );
}

/** Jump links under the page title. On phones the strip scrolls sideways; the fade shows there is more. */
export function SubNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="sticky top-16 z-20 border-b border-navy/20 bg-paper">
      <div className="mx-auto flex max-w-[1180px] gap-1 overflow-x-auto px-3 pr-12 [mask-image:linear-gradient(to_right,black_82%,transparent)] [scrollbar-width:none] sm:pr-3 sm:[mask-image:none] [&::-webkit-scrollbar]:hidden">
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} className="shrink-0 px-2.5 py-3 font-display text-[14px] font-semibold text-navy underline-offset-[6px] hover:underline">
            {i.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function Band({ children, tone = "paper", className = "", id }: {
  children: React.ReactNode;
  tone?: "paper" | "navy" | "cream";
  className?: string;
  id?: string;
}) {
  const skin = tone === "navy" ? "map-navy on-navy text-cream" : tone === "cream" ? "map-paper" : "bg-paper";
  return (
    <section id={id} className={`${skin} ${className}`} style={tone === "paper" ? undefined : tex(tone === "navy" ? "texture-blue" : "texture-beige")}>
      <div className="mx-auto max-w-[1180px] px-5 py-11 lg:py-14">{children}</div>
    </section>
  );
}

export function H2({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="max-w-[62ch]">
      <h2 className="text-[clamp(1.45rem,3vw,1.95rem)] text-navy [.on-navy_&]:text-gold">{children}</h2>
      {sub && <p className="mt-2.5">{sub}</p>}
    </div>
  );
}

export function Prose({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`max-w-[66ch] space-y-4 [&_a]:underline [&_a]:decoration-current/40 [&_a]:underline-offset-4 [&_a:hover]:decoration-current ${className}`}>
      {children}
    </div>
  );
}

/** Long rules fold away; the summary says what is inside. */
export function Fold({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="card group">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-display text-[17px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden="true" className="text-[24px] leading-none transition-transform duration-150 group-open:rotate-45">+</span>
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

export function Out({ href, children, className = "btn btn-line" }: { href: string; children: React.ReactNode; className?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}
