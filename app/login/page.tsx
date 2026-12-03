"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { BrandBlock } from "@/components/BrandBlock";
import { Icon } from "@/components/Ui";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabaseClient";
import { getFirstAvailableAppPath } from "@/utils/access";
import { readClientAccessProfile, bindClientSession } from "@/utils/storage";

function AuthForm() {
  const router = useRouter();
  const signUp = useSearchParams().get("mode") === "signup";
  const [visible, setVisible] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!configured) {
      setError("Supabase is not configured correctly.");
      return;
    }

    setLoading(true);

    try {
      const supabase = getSupabaseBrowserClient();

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      if (data.session?.access_token) {
        bindClientSession(data.session);
      }

      router.replace(getFirstAvailableAppPath(readClientAccessProfile()));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateAccount() {
    setError(null);
    setSuccess(null);

    if (!configured) {
      setError("Supabase is not configured correctly.");
      return;
    }

    if (!email || !password) {
      setError("Enter your email and password first.");
      return;
    }

    setLoading(true);

    try {
      const supabase = getSupabaseBrowserClient();

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            subscription_tier: "preview",
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session?.access_token) {
        bindClientSession(data.session);
        router.replace(getFirstAvailableAppPath(readClientAccessProfile()));
        router.refresh();
        return;
      }

      setSuccess("Account created. Check your email to confirm your account, then sign in.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="sla-auth">
    <div className="sla-auth-header"><BrandBlock href="/" /><a href="/">Back to home</a></div>
    <div className="sla-auth-grid">
      <section className="sla-auth-intro"><div className="sla-section-icon"><Icon name="blueprint" size={26} /></div><p className="sla-eyebrow">Your business workspace</p><h2>Big goals.<br />Clear next steps.</h2><p>Build a service business with a Blueprint, weekly tasks and AI guidance.</p><ul><li><Icon name="check" size={17} /> Pick the business you want to build</li><li><Icon name="check" size={17} /> Follow your launch roadmap</li><li><Icon name="check" size={17} /> Work through decisions with AI Coach</li></ul></section>
      <section className="sla-card sla-auth-card">
        <p className="sla-eyebrow">{signUp ? "Get started" : "Welcome back"}</p><h1>{signUp ? "Create an account" : "Sign in"}</h1>
        <p className="sla-muted">{signUp ? "Explore the business library with a free Preview account." : "Open your Service Launch Academy workspace."}</p>
        <form method="post" onSubmit={(event) => { if (signUp) { event.preventDefault(); void handleCreateAccount(); } else void handleSubmit(event); }}>
          <label className="sla-field"><span>Email address</span><input type="email" name="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
          <label className="sla-field"><span>Password</span><div className="sla-password"><input type={visible ? "text" : "password"} name="password" required autoComplete={signUp ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /><button type="button" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible(!visible)}><Icon name="eye" size={18} /></button></div></label>
          {error && <p className="sla-alert" role="alert">{error}</p>}
          {success && <p className="sla-notice" role="status">{success}</p>}
          <button type="submit" className="sla-button sla-button--primary" disabled={loading}>{loading ? "Please wait…" : signUp ? "Create account" : "Sign in"}<Icon name="arrow" size={17} /></button>
        </form>
        <p className="sla-auth-switch">{signUp ? "Already have an account?" : "New to Service Launch Academy?"} <a href={signUp ? "/login" : "/login?mode=signup"}>{signUp ? "Sign in" : "Create an account"}</a></p>
      </section>
    </div>
  </div>;
}

export default function LoginPage() {
  return <Suspense fallback={<div className="sla-empty" role="status">Loading sign in…</div>}><AuthForm /></Suspense>;
}
