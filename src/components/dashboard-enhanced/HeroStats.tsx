import { cn } from "@/lib/utils";

const DEMO = {
  newLeadsToday: 1240,
  emails24h: 8450,
  hotReplies: 320,
  conversionRate: 14.2,
} as const;

export type HeroStatsProps = {
  newLeadsToday: number;
  emails24h: number;
  hotReplies: number;
  conversionRate: number;
  /** When true, show curated demo numbers (workspace has no activity). */
  useDemo?: boolean;
};

function formatInt(n: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
}

function formatPct(n: number) {
  return `${n >= 10 ? n.toFixed(1) : n.toFixed(2)}%`;
}

const card =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] transition-all duration-200 hover:border-slate-300";

export function HeroStats({
  newLeadsToday,
  emails24h,
  hotReplies,
  conversionRate,
  useDemo = false,
}: HeroStatsProps) {
  const active = useDemo
    ? DEMO
    : {
        newLeadsToday,
        emails24h,
        hotReplies,
        conversionRate,
      };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
      <div className="lg:col-span-2">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/10 p-px shadow-sm">
          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)]",
              "hover:border-indigo-200",
            )}
          >
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-400/10 blur-3xl"
              aria-hidden
            />
            <div className="relative">
              <div className="text-xs font-medium uppercase tracking-wide text-slate-500">New Leads Today</div>
              <div className="mt-2 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                {formatInt(active.newLeadsToday)}
              </div>
              <div className="mt-1 text-xs text-slate-500">Pipeline inflow</div>
            </div>
          </div>
        </div>
      </div>

      <div className={cn(card)}>
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Emails Sent (24h)</div>
        <div className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{formatInt(active.emails24h)}</div>
        <div className="mt-1 text-xs text-slate-500">Outreach volume</div>
      </div>

      <div className={cn(card)}>
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Replies (Hot Leads)</div>
        <div className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{formatInt(active.hotReplies)}</div>
        <div className="mt-1 text-xs text-slate-500">Engaged prospects</div>
      </div>

      <div className={cn("lg:col-span-2", card)}>
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Conversion Rate</div>
        <div className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{formatPct(active.conversionRate)}</div>
        <div className="mt-1 text-xs text-slate-500">Replies ÷ total leads</div>
      </div>
    </div>
  );
}
