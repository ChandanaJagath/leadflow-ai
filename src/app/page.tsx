import Link from "next/link";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-16 lg:px-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Automation OS</div>
          <div className="text-xl font-semibold text-slate-900">{APP_NAME}</div>
        </div>
        <div className="flex gap-2">
          <Link href="/login">
            <Button variant="ghost" size="sm" type="button">
              Log in
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm" type="button">
              Get started
            </Button>
          </Link>
        </div>
      </header>

      <main className="mt-16 grid flex-1 gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Scrape leads. Run sequences. Automate follow-ups.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
            A multi-tenant CRM-style workspace with Playwright scraping, SendGrid delivery, Stripe
            billing, and a JSON workflow engine — built for teams that ship revenue, not demos.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register">
              <Button type="button">Create account</Button>
            </Link>
            <Link href="/login">
              <Button variant="secondary" type="button">
                Sign in
              </Button>
            </Link>
          </div>
        </div>

        <GlassCard>
          <div className="text-sm font-medium text-slate-900">What you get</div>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
              Headless scraping jobs with BullMQ workers (Railway/VPS).
            </li>
            <li className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
              Campaign sequences (Day 1 / 3 / 7) with delivery + engagement tracking.
            </li>
            <li className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
              Rule-based workflows: triggers, waits, conditions, follow-ups.
            </li>
            <li className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
              Stripe subscriptions with Free vs Pro entitlements.
            </li>
          </ul>
        </GlassCard>
      </main>

      <footer className="mt-16 border-t border-slate-200 pt-8 text-xs text-slate-500">
        Auth.js · Prisma · PostgreSQL · Next.js App Router
      </footer>
    </div>
  );
}
