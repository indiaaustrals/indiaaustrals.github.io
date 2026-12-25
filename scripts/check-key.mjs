// Runs before the build on GitHub. The Supabase key ends up in the public site, so
// refuse anything but the publishable one. Never prints the key.
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
if (!url && !key) { console.log("No database set: the portal stays hidden."); process.exit(0); }

const role = (() => {
  try { return JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role; } catch { return undefined; }
})();
const problems = [];
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) problems.push("The URL should look like https://<project>.supabase.co, with nothing after it.");
if (!key.startsWith("sb_publishable_") && role !== "anon") problems.push("The key is not the publishable (or anon) key. Do not use the secret or service-role key.");
if (process.env.NEXT_PUBLIC_SUPABASE_URL !== url || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== key) problems.push("A value has a space or line break around it.");
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("Database address and publishable key look right.");
