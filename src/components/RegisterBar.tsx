"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Phones only: a Register button that stays in reach once the first one has scrolled away. */
export default function RegisterBar() {
  const path = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const go = () => setShow(scrollY > 620 && innerHeight + scrollY < document.documentElement.scrollHeight - 260);
    go();
    addEventListener("scroll", go, { passive: true });
    return () => removeEventListener("scroll", go);
  }, [path]);
  if (!show || /^\/(register|portal|admin|queries)/.test(path)) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/60 bg-navy px-4 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5 lg:hidden">
      <Link href="/register" className="btn btn-gold w-full">Register Your Institution</Link>
    </div>
  );
}
