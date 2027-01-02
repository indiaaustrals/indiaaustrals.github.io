import Link from "next/link";
import Countdown from "./Countdown";
import { asset } from "@/lib/asset";
import { site } from "@/content/site";

export default function Hero() {
  return (
    <section>
      <div className="map-navy on-navy relative isolate overflow-hidden px-4 pb-9 pt-4 text-center text-cream" style={{ "--tex": `url(${asset("/img/brand/texture-blue.jpg")})` } as React.CSSProperties}>
        <div className="mx-auto flex max-w-[620px] items-center justify-between font-display text-[13px] font-semibold" aria-hidden="true">
          <span>2027</span><span className="h-4 w-px bg-cream/60" />
          <span style={{ fontFamily: "var(--font-deva)" }} className="text-[16px] font-normal">भारत</span>
          <span className="h-4 w-px bg-cream/60" /><span>DEL</span>
        </div>
        <div className="relative mx-auto mt-5 w-[min(68vw,300px)]">
          <img src={asset("/img/brand/logo.webp")} alt="India Australs 2027" width={900} height={823} className="h-auto w-full" fetchPriority="high" />
        </div>
        <h1 className="mx-auto mt-5 max-w-[24ch] text-[clamp(1.3rem,5.4vw,2.05rem)] sm:max-w-none">{site.longName.replace(" 2027", "")}</h1>
        <p className="mt-2 text-[18px]">{site.datesLabel} · {site.venue}, {site.city}</p>
        <div className="mx-auto mt-6 flex max-w-sm flex-col justify-center gap-3 sm:max-w-none sm:flex-row">
          <Link href="/register" className="btn btn-gold">Register Your Institution</Link>
          <Link href="/tournament" className="btn btn-light">About the Tournament</Link>
          <Link href="/queries" prefetch={false} className="btn btn-light">Raise a Query</Link>
        </div>
        <div className="mt-8"><Countdown /></div>
      </div>
      <div className="bg-cream pt-5">
        <picture>
          <source media="(max-width: 700px)" srcSet={asset("/img/brand/skyline-phone.svg")} />
          <img src={asset("/img/brand/skyline-desktop.svg")} alt="Delhi skyline" className="mx-auto block h-auto max-h-[150px] w-full object-contain object-bottom" />
        </picture>
      </div>
    </section>
  );
}
