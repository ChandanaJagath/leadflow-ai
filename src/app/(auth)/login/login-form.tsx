"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Input } from "@/components/ui/input";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "1";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }
    window.location.href = "/dashboard";
  }

  return (
    <div className="auth-card">
      <h1>Welcome back</h1>
      <p>Sign in to your workspace.</p>

      {registered ? (
        <div className="auth-banner-success">
          Account created. You can sign in now.
        </div>
      ) : null}

      {googleEnabled ? (
        <div className="auth-oauth-block">
          <button type="button" className="auth-secondary-btn" onClick={() => signIn("google", { callbackUrl: "/dashboard" })}>
            Continue with Google
          </button>
          <div className="auth-divider">
            <span />
            <span className="auth-divider-text">or email</span>
            <span />
          </div>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="auth-form">
        <div className="field">
          <label htmlFor="email">Email</label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {error ? <p className="auth-error">{error}</p> : null}
        <button type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="auth-footer">
        No account? <Link href="/register">Register</Link>
      </p>
    </div>
  );
}
