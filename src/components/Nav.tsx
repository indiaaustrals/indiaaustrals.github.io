"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { asset } from "@/lib/asset";
import Social from "./Social";

/** Registration is the gold button, so it is left out of the plain links. */
const pages = [...nav.filter((n) => n.href !== "/register"), { href: "/queries", label: "Queries" }];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const on = (href: string) => path === href || path.startsWith(`${href}/`);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className="on-navy sticky top-0 z-40 border-b-4 border-cream bg-navy text-cream">
      <div className="mx-auto flex h-[60px] max-w-[1180px] items-center gap-4 px-4">
        <Link href="/" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-3" aria-label={`${site.name}, home`}>
          <img src={asset("/img/brand/tiger.webp")} alt="" width={72} height={39} />
          <span className="font-display text-[14px] font-semibold leading-[1.15] tracking-[0.06em]">
            <span className="text-gold">India</span>
            <br />
            Australs
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-4 lg:flex xl:gap-7" aria-label="Main">
          {pages.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              prefetch={n.href === "/visa" || n.href === "/queries" ? false : undefined}
              aria-current={on(n.href) ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 py-1.5 font-display text-[13.5px] font-semibold tracking-[0.02em] xl:text-[14.5px] xl:tracking-[0.03em] transition-colors duration-150 ${on(n.href) ? "border-gold text-gold" : "border-transparent hover:text-gold"}`}
            >
              {n.label}
            </Link>
          ))}
          <Link href="/register" className="btn btn-gold !min-h-10 !px-5 !py-1">Registration</Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto grid h-12 w-12 place-items-center text-gold lg:hidden"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l16 16M22 6L6 22" /> : <path d="M3 7h22M3 14h22M3 21h22" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="absolute inset-x-0 top-full h-[calc(100dvh-56px)] overflow-y-auto bg-navy px-6 pb-10 pt-4 lg:hidden">
          {[{ href: "/", label: "Home" }, ...pages, { href: "/contact", label: "Contact Us" }, { href: "/portal", label: "Your Registration" }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-cream/20 py-4 font-display text-[21px] font-semibold">
              {n.label}
            </Link>
          ))}
          <Link href="/register" onClick={() => setOpen(false)} className="btn btn-gold mt-8 w-full">Registration</Link>
          <Social className="mt-9 justify-center text-gold" />
        </nav>
      )}
    </header>
  );
}
