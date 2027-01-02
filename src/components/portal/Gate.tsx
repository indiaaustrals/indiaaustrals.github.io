"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { db, explain } from "@/lib/supabase";
import { portalLive } from "@/lib/portal";
import { contactEmail } from "@/content/site";
import { Band } from "@/components/Shell";
import { Button, Field, Say } from "./ui";

export type Access = { userId: string; email: string; can: (permission: string) => boolean; /** Has any role, so can be assigned queries. */ staff: boolean };

type State = { at: "loading" } | { at: "out"; note?: string } | { at: "error" } | { at: "in"; access: Access };

/** Shows the login until someone is in, then hands their permissions to the page. */
export default function Gate({ children }: { children: (access: Access) => React.ReactNode }) {
  const [state, setState] = useState<State>({ at: "loading" });

  const check = useCallback(async () => {
    const { data } = await db().auth.getSession();
    if (!data.session) return setState({ at: "out" });
    const { data: access, error } = await db().rpc("my_access");
    if (error?.code === "28000" || error?.code === "PGRST301") {
      await db().auth.signOut({ scope: "local" });
      return setState({ at: "out", note: "Your session has ended. Log in again to carry on." });
    }
    if (error) return setState({ at: "error" });
    const permissions = access.permissions as string[];
    setState({
      at: "in",
      access: { userId: data.session.user.id, email: access.email, can: (p) => permissions.includes(p), staff: access.staff ?? permissions.length > 0 },
    });
  }, []);

  useEffect(() => {
    if (!portalLive) return;
    void check();
    const { data } = db().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") setState((s) => (s.at === "in" ? { at: "out" } : s));
    });
    return () => data.subscription.unsubscribe();
  }, [check]);

  if (!portalLive) {
    return (
      <Band>
        <p className="text-[15.5px]">
          Online registration is not running yet. Until then, write to{" "}
          <a className="border-b border-navy/40" href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      </Band>
    );
  }
  if (state.at === "loading") return <Band><div role="status">Loading…</div></Band>;
  if (state.at === "error") {
    return (
      <Band>
        <Say error="We could not reach the registration system. Check your connection." />
        <Button className="mt-4" onClick={() => { setState({ at: "loading" }); void check(); }}>Try again</Button>
      </Band>
    );
  }
  if (state.at === "out") return <Band><Login note={state.note} onDone={check} /></Band>;

  const { access } = state;
  return (
    <>
      <div className="border-b border-ink/15 bg-paper-2">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5 text-[13.5px]">
          <span className="min-w-0 [overflow-wrap:anywhere]">Logged in as {access.email}</span>
          <span className="ml-auto flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/portal/" className="border-b border-navy/40 hover:border-navy">My registration</Link>
            <Link href="/queries/" className="border-b border-navy/40 hover:border-navy">My queries</Link>
            {access.staff && (
              <Link href="/admin/" className="border-b border-navy/40 hover:border-navy">Admin</Link>
            )}
            <button type="button" className="cursor-pointer border-b border-navy/40 hover:border-navy" onClick={async () => {
              await db().auth.signOut({ scope: "local" });
              setState({ at: "out" });
            }}>
              Log out
            </button>
          </span>
        </div>
      </div>
      {children(access)}
    </>
  );
}

function Login({ note, onDone }: { note?: string; onDone: () => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = async (to: string) => {
    setBusy(true);
    setError("");
    const { error } = await db().auth.signInWithOtp({ email: to, options: { shouldCreateUser: true } });
    setBusy(false);
    if (error) {
      setError(
        error.status === 429
          ? "Too many codes requested. Wait a minute, then try again."
          : error.code === "validation_failed" || error.code === "email_address_invalid"
            ? "That email address does not look right."
            : "We could not send the code. Try again in a minute.",
      );
      return;
    }
    setSentTo(to);
    setCode("");
    setWait(60);
  };

  const verify = async () => {
    setBusy(true);
    setError("");
    const { error } = await db().auth.verifyOtp({ email: sentTo, token: code.trim(), type: "email" });
    if (error) {
      setBusy(false);
      setError(
        error.status === 429
          ? "Too many tries. Wait a few minutes, then ask for a new code."
          : error.status && error.status < 500
            ? "That code is wrong or has run out. Check it, or ask for a new one."
            : explain(error),
      );
      return;
    }
    await onDone();
  };

  return (
    <div className="max-w-md">
      <h2 className="text-[1.8rem]">{sentTo ? "Enter your code" : "Log in"}</h2>
      {note && !sentTo && <Say ok={note} />}
      {sentTo ? (
        <form className="mt-4" onSubmit={(e) => { e.preventDefault(); void verify(); }}>
          <div className="mb-4 text-[15px] leading-[1.62] [overflow-wrap:anywhere]">
            We sent an 8-digit code to <strong>{sentTo}</strong>. It runs out in ten minutes.
          </div>
          <Field key="code" label="Code" value={code} onChange={(e) => setCode(e.target.value)} required autoFocus
            inputMode="numeric" autoComplete="one-time-code" pattern="\s*[0-9]{8}\s*" title="The 8 digits from the email" />
          <Say error={error} />
          <Button type="submit" disabled={busy} className="mt-5 w-full">{busy ? "Checking…" : "Log in"}</Button>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button quiet disabled={busy || wait > 0} onClick={() => void send(sentTo)}>
              {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
            </Button>
            <Button quiet disabled={busy} onClick={() => { setSentTo(""); setError(""); }}>Use another email</Button>
          </div>
        </form>
      ) : (
        <form className="mt-4" onSubmit={(e) => { e.preventDefault(); void send(email.trim().toLowerCase()); }}>
          <div className="mb-4 text-[15px] leading-[1.62]">
            There is no password. We email you a new code each time you log in, and your first one sets up your account.
          </div>
          <Field key="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <Say error={error} />
          <Button type="submit" disabled={busy} className="mt-5 w-full">{busy ? "Sending…" : "Email me a code"}</Button>
        </form>
      )}
    </div>
  );
}
