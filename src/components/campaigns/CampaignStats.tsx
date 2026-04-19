"use client";

import { cn } from "@/lib/utils";

const DEMO = {
  emailsSent: 520,
  openRate: 41,
  replyRate: 9,
} as const;

export type CampaignStatsProps = {
  emailsSent: number;
  openRate: number;
  replyRate: number;
  /** When true, show curated demo metrics (no sends yet). */
  useDemo?: boolean;
};

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] transition-all duration-200",
        "hover:border-slate-300",
      )}
    >
      <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums text-slate-900">{value}</div>
    </div>
  );
}

export function CampaignStats({ emailsSent, openRate, replyRate, useDemo = false }: CampaignStatsProps) {
  const s = useDemo ? DEMO : { emailsSent, openRate, replyRate };

  return (
    <div className="grid min-w-0 grid-cols-3 gap-4 max-sm:grid-cols-1">
      <StatBox label="Emails Sent" value={new Intl.NumberFormat("en-US").format(s.emailsSent)} />
      <StatBox label="Open Rate" value={`${s.openRate.toFixed(1)}%`} />
      <StatBox label="Reply Rate" value={`${s.replyRate.toFixed(1)}%`} />
    </div>
  );
}
