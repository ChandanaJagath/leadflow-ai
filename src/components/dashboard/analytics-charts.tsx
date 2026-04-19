"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

export type DailyPoint = { date: string; leads: number; emails: number };

export function AnalyticsCharts({
  series,
  kpis,
}: {
  series: DailyPoint[];
  kpis: { responseRate: number; conversionRate: number };
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-[14px] border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] lg:col-span-2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-900">Pipeline velocity</div>
            <div className="text-xs text-slate-500">Leads & emails (last 14 days)</div>
          </div>
        </div>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="lfLeads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="lfEmails" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
                labelStyle={{ color: "#0f172a" }}
              />
              <Area type="monotone" dataKey="leads" stroke="#6366f1" fill="url(#lfLeads)" strokeWidth={2} />
              <Area type="monotone" dataKey="emails" stroke="#10b981" fill="url(#lfEmails)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-[14px] border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)]">
          <div className="text-xs uppercase tracking-wide text-slate-500">Response rate</div>
          <div className="mt-2 text-3xl font-semibold text-slate-900">{kpis.responseRate.toFixed(1)}%</div>
          <div className="mt-1 text-xs text-slate-500">Opened or replied vs sent</div>
        </div>
        <div className="rounded-[14px] border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)]">
          <div className="text-xs uppercase tracking-wide text-slate-500">Lead conversion</div>
          <div className="mt-2 text-3xl font-semibold text-slate-900">{kpis.conversionRate.toFixed(1)}%</div>
          <div className="mt-1 text-xs text-slate-500">Replied / total leads</div>
        </div>
        <div className="rounded-[14px] border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)]">
          <div className="text-sm font-medium text-slate-900">Email volume</div>
          <div className="mt-3 h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ left: 0, right: 0, top: 4, bottom: 0 }}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" hide />
                <Tooltip
                  contentStyle={{
                    background: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 12,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Bar dataKey="emails" fill="rgba(99,102,241,0.65)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
