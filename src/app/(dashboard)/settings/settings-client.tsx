"use client";

import { useState, useTransition } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SettingsClient({
  plan,
  leadCount,
  leadLimit,
  stripeEnabled,
}: {
  plan: "FREE" | "PRO";
  leadCount: number;
  leadLimit: number | null;
  stripeEnabled: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [keyword, setKeyword] = useState("real estate agents");
  const [location, setLocation] = useState("USA");
  const [daily, setDaily] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function runScrape() {
    setMsg(null);
    const res = await fetch("/api/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword, location, daily }),
    });
    const data = (await res.json()) as { error?: string; hint?: string; mode?: string; jobId?: string };
    if (!res.ok) {
      setMsg(data.error ?? "Scrape request failed");
      return;
    }
    setMsg(`Job ${data.jobId} (${data.mode ?? "unknown"})`);
    startTransition(() => window.location.reload());
  }

  async function upgrade() {
    setMsg(null);
    const res = await fetch("/api/stripe/checkout", { method: "POST" });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok) {
      setMsg(data.error ?? "Checkout unavailable");
      return;
    }
    if (data.url) window.location.href = data.url;
  }

  return (
    <div className="space-y-6">
      <GlassCard padding="p-6">
        <div className="text-sm font-medium text-slate-900">Plan & usage</div>
        <p className="mt-1 text-sm text-slate-500">
          Free includes a bounded number of stored leads; Pro unlocks higher scraping throughput and automation scale.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs text-slate-600">Current plan</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900">{plan}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs text-slate-600">Leads stored</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900">
              {leadCount}
              {leadLimit ? <span className="text-sm text-slate-500"> / {leadLimit}</span> : null}
            </div>
          </div>
          <div className="flex items-end">
            {plan === "FREE" ? (
              <Button type="button" className="w-full" onClick={upgrade} disabled={!stripeEnabled || pending}>
                {stripeEnabled ? "Upgrade to Pro" : "Configure Stripe keys"}
              </Button>
            ) : (
              <div className="text-sm text-slate-500">You are on Pro.</div>
            )}
          </div>
        </div>
      </GlassCard>

      <GlassCard padding="p-6">
        <div className="text-sm font-medium text-slate-900">Lead scraping</div>
        <p className="mt-1 text-sm text-slate-500">
          Jobs are processed by the worker (Playwright + BullMQ). For local development you can set{" "}
          <span className="font-mono text-xs text-slate-800">SCRAPE_INLINE=true</span>.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <div className="text-xs text-slate-600">Keyword</div>
            <Input className="mt-1" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          </div>
          <div>
            <div className="text-xs text-slate-600">Location</div>
            <Input className="mt-1" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={daily} onChange={(e) => setDaily(e.target.checked)} />
          Enable daily cron re-run (requires worker + `/api/cron/daily-scrape` scheduling)
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" onClick={runScrape} disabled={pending}>
            Enqueue scrape job
          </Button>
        </div>

        {msg ? <div className="mt-3 text-sm text-slate-600">{msg}</div> : null}
      </GlassCard>

      <GlassCard padding="p-6">
        <div className="text-sm font-medium text-slate-900">Operational checklist</div>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
          <li>
            <span className="font-medium text-slate-800">PostgreSQL</span>: set <span className="font-mono text-xs">DATABASE_URL</span>{" "}
            then <span className="font-mono text-xs">npm run db:push</span> or <span className="font-mono text-xs">npm run db:migrate</span>.
          </li>
          <li>
            <span className="font-medium text-slate-800">Redis</span>: set <span className="font-mono text-xs">REDIS_URL</span> and run{" "}
            <span className="font-mono text-xs">npm run worker</span>.
          </li>
          <li>
            <span className="font-medium text-slate-800">SendGrid</span>:{" "}
            <span className="font-mono text-xs">SENDGRID_API_KEY</span> +{" "}
            <span className="font-mono text-xs">SENDGRID_FROM_EMAIL</span>.
          </li>
          <li>
            <span className="font-medium text-slate-800">Auth</span>: <span className="font-mono text-xs">AUTH_SECRET</span> + optional
            Google OAuth keys.
          </li>
        </ul>
      </GlassCard>
    </div>
  );
}
