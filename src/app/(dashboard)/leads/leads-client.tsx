"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format, startOfDay } from "date-fns";
import type { Lead } from "@/generated/prisma";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useLeadSelection, useSelectedLeadIds } from "@/store/lead-selection";
import { LeadStatsBar } from "@/components/leads-enhanced/LeadStatsBar";
import { BulkActionsBar } from "@/components/leads-enhanced/BulkActionsBar";
import { EmptyStateLeads } from "@/components/leads-enhanced/EmptyStateLeads";
import { cn } from "@/lib/utils";

const STATUS_BADGE: Record<string, string> = {
  NEW: "border-blue-200 bg-blue-50 text-blue-800",
  CONTACTED: "border-amber-200 bg-amber-50 text-amber-800",
  REPLIED: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

type CampaignOption = { id: string; name: string };

export function LeadsClient({
  initialLeads,
  campaigns,
  initialFilters,
}: {
  initialLeads: Lead[];
  campaigns: CampaignOption[];
  initialFilters: { keyword: string; from: string; to: string };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [keyword, setKeyword] = useState(initialFilters.keyword);
  const [from, setFrom] = useState(initialFilters.from);
  const [to, setTo] = useState(initialFilters.to);
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? "");
  const [message, setMessage] = useState<string | null>(null);

  const selectedIds = useSelectedLeadIds();
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const { toggle, setMany, clear } = useLeadSelection();

  const allIds = useMemo(() => initialLeads.map((l) => l.id), [initialLeads]);

  const leadStats = useMemo(() => {
    const total = initialLeads.length;
    const contacted = initialLeads.filter((l) => l.status === "CONTACTED").length;
    const replied = initialLeads.filter((l) => l.status === "REPLIED").length;
    const todayKey = format(startOfDay(new Date()), "yyyy-MM-dd");
    const newToday = initialLeads.filter(
      (l) => format(startOfDay(l.createdAt), "yyyy-MM-dd") === todayKey,
    ).length;
    return { total, contacted, replied, newToday };
  }, [initialLeads]);

  function applyFilters() {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("keyword", keyword.trim());
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    startTransition(() => router.push(`/leads?${params.toString()}`));
  }

  async function bulkStatus(status: "NEW" | "CONTACTED" | "REPLIED") {
    setMessage(null);
    if (!selectedIds.length) return;
    const res = await fetch("/api/leads/bulk", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, status }),
    });
    if (!res.ok) {
      setMessage("Could not update leads.");
      return;
    }
    clear();
    startTransition(() => router.refresh());
  }

  async function sendCampaign() {
    setMessage(null);
    if (!selectedIds.length || !campaignId) {
      setMessage("Select leads and a campaign.");
      return;
    }
    const res = await fetch("/api/outreach/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ campaignId, leadIds: selectedIds }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMessage(data.error ?? "Send failed. Check SendGrid configuration.");
      return;
    }
    clear();
    startTransition(() => router.refresh());
    setMessage("Campaign send queued / completed for selected leads.");
  }

  function exportCsv() {
    setMessage(null);
    if (!selectedIds.length) {
      setMessage("Select leads to export.");
      return;
    }
    const rows = initialLeads.filter((l) => selectedIds.includes(l.id));
    const headers = ["name", "email", "website", "keyword", "location", "status", "source", "createdAt"];
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [headers.join(",")];
    for (const r of rows) {
      lines.push(
        [
          r.name,
          r.email ?? "",
          r.website ?? "",
          r.keyword ?? "",
          r.location ?? "",
          r.status,
          r.source,
          r.createdAt.toISOString(),
        ]
          .map((x) => esc(String(x)))
          .join(","),
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage(`Exported ${rows.length} leads.`);
  }

  async function deleteLeads() {
    setMessage(null);
    if (!selectedIds.length) return;
    if (!window.confirm(`Delete ${selectedIds.length} lead(s)? This cannot be undone.`)) return;
    const res = await fetch("/api/leads/bulk", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds }),
    });
    if (!res.ok) {
      setMessage("Could not delete leads.");
      return;
    }
    clear();
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-6">
      <LeadStatsBar stats={leadStats} useDemo={initialLeads.length === 0} />

      <GlassCard padding="p-5">
        <div className="grid gap-3 md:grid-cols-4 md:items-end">
          <div>
            <div className="text-xs text-slate-600">Keyword</div>
            <Input className="mt-1" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search keyword, name, location" />
          </div>
          <div>
            <div className="text-xs text-slate-600">From</div>
            <Input className="mt-1" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <div className="text-xs text-slate-600">To</div>
            <Input className="mt-1" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button type="button" onClick={applyFilters} disabled={pending}>
              Apply
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setKeyword("");
                setFrom("");
                setTo("");
                startTransition(() => router.push("/leads"));
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      </GlassCard>

      {selectedIds.length ? (
        <div className="space-y-2">
          <BulkActionsBar
            selectedCount={selectedIds.length}
            onSendCampaign={sendCampaign}
            onMarkContacted={() => bulkStatus("CONTACTED")}
            onMarkReplied={() => bulkStatus("REPLIED")}
            onExportCsv={exportCsv}
            onDeleteLeads={deleteLeads}
            onSelectAll={() => setMany(allIds, true)}
            onClear={() => clear()}
            disabled={pending}
            campaignSelect={
              <select
                className="h-9 min-w-[160px] rounded-[10px] border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm"
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            }
          />
          {message ? <div className="text-sm text-slate-600">{message}</div> : null}
        </div>
      ) : null}

      <GlassCard padding="p-0" className="overflow-hidden">
        {!initialLeads.length ? (
          <EmptyStateLeads />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="w-12 px-4 py-3">
                    <span className="flex h-5 items-center justify-center">
                      <input
                        type="checkbox"
                        className="cursor-pointer"
                        aria-label="Select all"
                        checked={allIds.length > 0 && selectedSet.size === allIds.length}
                        onChange={(e) => {
                          if (e.target.checked) setMany(allIds, true);
                          else clear();
                        }}
                      />
                    </span>
                  </th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Keyword</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initialLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="cursor-pointer transition-colors duration-200 hover:bg-slate-50"
                  >
                    <td className="align-middle px-4 py-3">
                      <span className="flex h-9 items-center justify-center">
                        <input
                          type="checkbox"
                          className="cursor-pointer"
                          checked={selectedSet.has(lead.id)}
                          onChange={() => toggle(lead.id)}
                          aria-label={`Select ${lead.name}`}
                        />
                      </span>
                    </td>
                    <td className="align-middle px-4 py-3 font-medium text-slate-900">{lead.name}</td>
                    <td className="align-middle px-4 py-3 text-slate-600">{lead.email ?? "—"}</td>
                    <td className="align-middle px-4 py-3 text-slate-600">
                      {lead.website ? (
                        <a
                          className="text-indigo-600 hover:underline"
                          href={lead.website}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Link
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="align-middle px-4 py-3 text-slate-600">{lead.keyword ?? "—"}</td>
                    <td className="align-middle px-4 py-3 text-slate-600">{lead.location ?? "—"}</td>
                    <td className="align-middle px-4 py-3">
                      <Badge
                        variant={lead.status}
                        className={cn("rounded-full px-2 py-1 text-xs", STATUS_BADGE[lead.status])}
                      >
                        {lead.status}
                      </Badge>
                    </td>
                    <td className="align-middle px-4 py-3 text-slate-500">
                      {lead.createdAt.toISOString().slice(0, 10)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
