import Link from "next/link";
import Social from "./Social";
import { nav, links, site, contactEmail } from "@/content/site";
import { asset } from "@/lib/asset";
import { softEmail } from "@/lib/softEmail";

const item = "block py-2 hover:text-gold";

export default function Footer() {
  return (
    <footer className="on-navy bg-ink text-cream">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.2fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <img src={asset("/img/brand/tiger.webp")} alt="" width={110} height={59} loading="lazy" />
          <p className="mt-3 font-display text-[18px] font-semibold"><span className="text-gold">India</span> Australs 2027</p>
          <p className="mt-1 text-cream/80">{site.datesLabel} · Delhi</p>
          <h2 className="mt-7 text-[16px] text-gold">Contact Us</h2>
          <p className="mt-1">
            <a href={`mailto:${contactEmail}`} className="underline decoration-cream/40 underline-offset-4 hover:text-gold">{softEmail(contactEmail)}</a>
          </p>
          <h2 className="mt-7 text-[16px] text-gold">Follow Us</h2>
          <Social className="mt-3" />
        </div>
        <div>
          <h2 className="text-[16px] text-gold">Pages</h2>
          <ul className="mt-2">{nav.map((n) => <li key={n.href}><Link href={n.href} prefetch={n.href === "/visa" ? false : undefined} className={item}>{n.label}</Link></li>)}<li><Link href="/tournament/#media" className={item}>In the Media</Link></li>
            <li><Link href="/delhi/#stay" className={item}>Accommodation</Link></li>
            <li><Link href="/contact" className={item}>Contact Us</Link></li>
            <li><Link href="/portal" prefetch={false} className={item}>Your Registration</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-[16px] text-gold">Useful Links</h2>
          <ul className="mt-2">
            {[["DCA Applications", links.dcaPortal], ["AIDA Website", links.aida], ["AIDA Constitution", links.constitution]].map(([t, h]) => (
              <li key={h}><a href={h} target="_blank" rel="noopener noreferrer" className={item}>{t} <span aria-hidden="true">↗</span></a></li>
            ))}
          </ul>
        </div>
      </div>
      <p className="border-t border-cream/15 px-5 py-5 text-center text-[14.5px] text-cream/75">
        Website created by <span className="text-gold">Mahor Nagda</span>
      </p>
    </footer>
  );
}
