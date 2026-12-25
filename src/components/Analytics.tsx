"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";

type Counter = { count?: (v: { path: string; title: string; referrer: string }) => void };

/**
 * Visitor counts, without cookies: https://mahor.goatcounter.com
 * count.js is GoatCounter's own script, kept in public/. It counts the first page;
 * moving between pages does not reload the site, so those are counted here.
 */
export default function Analytics() {
  const path = usePathname();
  const last = useRef(path);

  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    // Wait a moment for the new page's title.
    const t = setTimeout(() => {
      const gc = (window as unknown as { goatcounter?: Counter }).goatcounter;
      gc?.count?.({ path: location.pathname, title: document.title, referrer: "" });
    }, 300);
    return () => clearTimeout(t);
  }, [path]);

  return <Script src={asset("/count.js")} data-goatcounter="https://mahor.goatcounter.com/count" strategy="afterInteractive" />;
}
