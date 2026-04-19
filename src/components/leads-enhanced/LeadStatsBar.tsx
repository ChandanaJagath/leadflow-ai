"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const DEMO = {
  total: 1240,
  contacted: 620,
  replied: 143,
  newToday: 27,
} as const;

export type LeadStats = {
  total: number;
  contacted: number;
  replied: number;
  newToday: number;
};

export type LeadStatsBarProps = {
  stats: LeadStats;
  /** When true (no leads in the current result set), show curated demo numbers. */
  useDemo?: boolean;
};

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] transition-all duration-200",
        "hover:border-slate-300",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</div>
        </div>
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm text-indigo-600"
          aria-hidden
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function formatInt(n: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
}

export function LeadStatsBar({ stats, useDemo = false }: LeadStatsBarProps) {
  const s = useDemo ? DEMO : stats;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <StatCard label="Total Leads" value={formatInt(s.total)} icon={<span className="opacity-90">◎</span>} />
      <StatCard label="Contacted" value={formatInt(s.contacted)} icon={<span className="opacity-90">→</span>} />
      <StatCard label="Replied" value={formatInt(s.replied)} icon={<span className="opacity-90">★</span>} />
      <StatCard label="New Today" value={formatInt(s.newToday)} icon={<span className="opacity-90">✦</span>} />
    </div>
  );
}
