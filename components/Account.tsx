"use client";

import { createClient, type User } from "@supabase/supabase-js";
import { useEffect, useState, type ReactNode } from "react";
import { readProfile, restoreProfile, watchProfile } from "@/lib/profile";
import { useAccountStorage } from "@/lib/store";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://zbejfwgnpquqzoehpuzl.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_s-NMSIjJMIbtBcPiNbzQJA_jlBl7xpK";
const db = url && key && typeof window !== "undefined" ? createClient(url, key) : null;
const table = "levelup_profiles";
const button = "rounded-lg bg-amber px-4 py-2 text-sm font-medium text-ink";

export function Account({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>();
  const [mode, setMode] = useState<"loading" | "login" | "new" | "ready" | "guest">("loading");
  const [message, setMessage] = useState("");
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!db) return;
    let currentId: string | undefined;
    const { data } = db.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "SIGNED_OUT") {
        if (currentId && currentId !== session?.user.id) {
          setMode("loading");
          location.reload();
          return;
        }
        currentId = session?.user.id;
        setUser(prev => prev?.id === session?.user.id && prev !== undefined ? prev : session?.user ?? null);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user === undefined || !db) return;
    if (!user) {
      setMode("login");
      return;
    }
    let active = true;
    setMode("loading");
    setMessage("");
    db.from(table).select("data,revision").eq("owner", user.id).maybeSingle().then(({ data, error }) => {
      if (!active) return;
      if (error) return setMessage("Could not load your records. Refresh to retry.");
      if (!data) return setMode("new");
      useAccountStorage();
      restoreProfile(data.data);
      setRevision(data.revision);
      setMode("ready");
    });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!db || !user || mode !== "ready") return;
    const client = db;
    const owner = user.id;
    let version = revision;
    let active = true, dirty = false, saving = false, conflict = false;
    let retry: number;
    async function flush() {
      if (!active || !dirty || saving || conflict) return;
      saving = true;
      dirty = false;
      setMessage("Saving…");
      const result = await client.from(table).update({ data: readProfile(), revision: version + 1 })
        .eq("owner", owner).eq("revision", version).select("revision").maybeSingle();
      saving = false;
      if (!active) return;
      if (result.error) {
        dirty = true;
        setMessage("Unsaved changes · retrying");
        window.clearTimeout(retry);
        retry = window.setTimeout(flush, 5000);
      } else if (!result.data) {
        conflict = true;
        setMessage("Another session changed your data. Download your changes before refreshing.");
      } else {
        version++;
        setMessage("");
        void flush();
      }
    }
    const stop = watchProfile(() => { dirty = true; void flush(); });
    function warn(event: BeforeUnloadEvent) {
      if (dirty || saving || conflict) {
        event.preventDefault();
        event.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => {
      active = false;
      stop();
      window.clearTimeout(retry);
      window.removeEventListener("beforeunload", warn);
    };
  }, [mode, revision, user]);


  async function start(blank: boolean) {
    if (!db || !user) return;
    setBusy(true);
    const { error } = await db.from(table).insert({ owner: user.id, data: readProfile(blank) });
    if (error) setMessage("Could not create your profile. Refresh to retry.");
    else location.reload();
    setBusy(false);
  }

  async function signOut() {
    const result = await db!.auth.signOut({ scope: "local" });
    if (result.error) setMessage("Could not sign out. Please retry.");
    else location.reload();
  }

  if (mode === "guest" || (mode === "ready" && user)) return <>
    <div className="flex flex-wrap justify-end gap-3 px-5 pt-4 text-xs text-muted md:ml-[220px]">
      {mode === "guest" ? <>Only saved in this browser <button className="text-amber" onClick={() => location.reload()}>Sign in</button></> :
        <><span>{user?.email}</span><span role="status">{message || "Saved"}</span>
          {message && <a download="levelup.json" className="text-amber" href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(readProfile()))}>Download records</a>}
          <button className="text-amber disabled:opacity-50" disabled={!!message && message !== "Could not sign out. Please retry."} onClick={signOut}>Sign out</button></>}
    </div>
    {children}
  </>;

  return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-6">
    <h1 className="text-3xl font-semibold text-ivory">Level Up</h1>
    {mode === "loading" && !message && <p>Loading your account…</p>}
    {mode === "login" && <form className="flex flex-col gap-4" onSubmit={async event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const credentials = { email: String(form.get("email")).trim(), password: String(form.get("password")) };
      setBusy(true);
      setMessage("");
      const result = signup
        ? await db!.auth.signUp({ ...credentials, options: { emailRedirectTo: location.origin } })
        : await db!.auth.signInWithPassword(credentials);
      setBusy(false);
      if (result.error) setMessage(result.error.message);
      else if (!result.data.session) {
        setSignup(false);
        setMessage("Check your inbox to confirm your email, then sign in.");
      }
    }}>
      <p className="text-muted">{signup ? "Create an account to sync your study records." : "Sign in to access your study records."}</p>
      <input className="rounded-lg bg-surface-high p-3" type="email" name="email" placeholder="Email" aria-label="Email" autoComplete="email" required />
      <input className="rounded-lg bg-surface-high p-3" type="password" name="password" placeholder="Password" aria-label="Password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 10 : 1} required />
      <button className={button} disabled={busy}>{signup ? "Create account" : "Sign in"}</button>
      <button type="button" className="text-sm text-amber" onClick={() => { setSignup(!signup); setMessage(""); }}>{signup ? "Already registered? Sign in" : "Create an account"}</button>
      <button type="button" className="text-sm text-muted" onClick={() => setMode("guest")}>Continue with browser data only</button>
    </form>}
    {mode === "new" && <><p>Set up your records for {user?.email}. Import only if this browser’s study history belongs to you. The original stays on this device.</p>
      <button disabled={busy} className={button} onClick={() => start(false)}>Copy browser records to my account</button>
      <button disabled={busy} onClick={() => start(true)}>Start with an empty account</button></>}
    {message && <p role="status" className="text-sm text-muted">{message}</p>}
    {user && <button className="text-sm text-amber" onClick={signOut}>Sign out</button>}
  </main>;
}
