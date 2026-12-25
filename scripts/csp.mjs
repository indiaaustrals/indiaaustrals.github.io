// Runs after "next build". Gives every page a content security policy: only this
// site's own scripts run, and pages can only talk to this site and the database.
// If hostile text ever got into a page, it could neither run nor send data away.
import { createHash } from "node:crypto";
import { globSync, readFileSync, writeFileSync } from "node:fs";

const database = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : "";
const pages = globSync("out/**/*.html");
if (!pages.length) throw new Error("No pages in out/. Run next build first.");

for (const page of pages) {
  const html = readFileSync(page, "utf8");
  // Next writes a few scripts into each page; allow exactly those, by fingerprint.
  const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)];
  const hashes = new Set(inline.map(([, code]) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`));
  const policy = [
    "default-src 'none'",
    `script-src 'self' ${[...hashes].join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    // goatcounter.com is where src/components/Analytics.tsx sends visitor counts.
    `connect-src 'self' https://mahor.goatcounter.com ${database}`.trim(),
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
  if (!html.includes("<head>")) throw new Error(`${page} has no <head>`);
  writeFileSync(page, html.replace("<head>", () => `<head><meta http-equiv="Content-Security-Policy" content="${policy}"/>`));
}
console.log(`Content security policy added to ${pages.length} pages.`);
