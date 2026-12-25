"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageHead } from "./Shell";

/** Keeps an old address working after its page has moved. */
export default function Moved({ to, name }: { to: string; name: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return (
    <PageHead title="This Page Has Moved">
      <Link href={to} className="btn btn-gold mt-6">Go to {name}</Link>
    </PageHead>
  );
}
