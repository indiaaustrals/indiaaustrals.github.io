// Sends the emails waiting in public.emails. The database wakes it every minute
// when there are some (private.wake_sender), and it works through them over SMTP.
import nodemailer from "nodemailer";
import postgres from "postgres";

const env = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
};

const secret = env("SEND_EMAILS_SECRET");
const from = env("SMTP_FROM");
const replyTo = Deno.env.get("SMTP_REPLY_TO") || undefined;
// Supabase blocks ports 25 and 587 from functions, so this is 465 (TLS) unless told otherwise.
const port = Number(Deno.env.get("SMTP_PORT") || 465);
const user = Deno.env.get("SMTP_USER");
const mailer = nodemailer.createTransport({
  host: env("SMTP_HOST"),
  port,
  secure: port === 465,
  auth: user ? { user, pass: env("SMTP_PASS") } : undefined,
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 20_000,
});
const sql = postgres(env("SUPABASE_DB_URL"), { prepare: false, max: 1, idle_timeout: 20 });

async function sameSecret(given: string): Promise<boolean> {
  const digest = async (s: string) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([digest(given), digest(secret)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

type Email = { id: string; recipient: string; subject: string; body: string };

Deno.serve(async (request) => {
  if (!(await sameSecret(request.headers.get("x-send-secret") ?? ""))) {
    return new Response("Forbidden", { status: 403 });
  }

  const stopAt = Date.now() + 40_000;
  let sent = 0;
  let failed = 0;
  // One at a time, so a run that is cut short leaves at most one email in doubt.
  while (Date.now() < stopAt) {
    const [email] = await sql<Email[]>`select * from private.claim_emails(1)`;
    if (!email) break;
    let error: string | null = null;
    try {
      await mailer.sendMail({ from, replyTo, to: email.recipient, subject: email.subject, text: email.body });
      sent++;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
      failed++;
      console.error(`Email ${email.id} was not sent: ${error}`);
    }
    await sql`select private.finish_email(${email.id}, ${error})`;
  }
  return Response.json({ sent, failed });
});
