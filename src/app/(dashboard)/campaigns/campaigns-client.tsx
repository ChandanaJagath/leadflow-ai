"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Campaign, CampaignSequenceStep } from "@/generated/prisma";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TextArea } from "@/components/ui/input";
import { CampaignStats } from "@/components/campaigns/CampaignStats";
import { SequenceTimeline } from "@/components/campaigns/SequenceTimeline";
import { TemplateVariables } from "@/components/campaigns/TemplateVariables";
import { CampaignPreview } from "@/components/campaigns/CampaignPreview";
import { cn } from "@/lib/utils";

type Row = Campaign & { steps: CampaignSequenceStep[] };

export function CampaignsClient({
  initialCampaigns,
  outreachStats,
}: {
  initialCampaigns: Row[];
  outreachStats: { emailsSent: number; openRate: number; replyRate: number };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [steps, setSteps] = useState([
    { dayOffset: 1, subject: "", body: "" },
    { dayOffset: 3, subject: "", body: "" },
    { dayOffset: 7, subject: "", body: "" },
  ]);
  const [error, setError] = useState<string | null>(null);

  const sorted = useMemo(
    () => initialCampaigns.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [initialCampaigns],
  );

  async function createCampaign() {
    setError(null);
    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        steps: steps
          .filter((s) => s.subject.trim() && s.body.trim())
          .map((s) => ({
            dayOffset: s.dayOffset,
            subject: s.subject.trim(),
            body: s.body.trim(),
          })),
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not create campaign");
      return;
    }
    setName("");
    setSteps([
      { dayOffset: 1, subject: "", body: "" },
      { dayOffset: 3, subject: "", body: "" },
      { dayOffset: 7, subject: "", body: "" },
    ]);
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-6">
      <CampaignStats
        emailsSent={outreachStats.emailsSent}
        openRate={outreachStats.openRate}
        replyRate={outreachStats.replyRate}
        useDemo={outreachStats.emailsSent === 0}
      />

      <SequenceTimeline />

      <TemplateVariables />

      <GlassCard padding="p-6">
        <div className="text-sm font-medium text-slate-900">Create campaign</div>
        <p className="mt-1 text-sm text-slate-500">
          Define a sequence. Day offsets are relative to the first send for each lead.
        </p>

        <div className="mt-4 grid gap-3">
          <div>
            <div className="text-xs text-slate-600">Name</div>
            <Input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Outbound — vertical name" />
          </div>

          {steps.map((s, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="text-xs font-medium text-slate-600">Day {s.dayOffset}</div>
              <div className="mt-2 grid gap-2 md:grid-cols-2">
                <Input
                  value={s.subject}
                  onChange={(e) => {
                    const next = steps.slice();
                    next[idx] = { ...next[idx]!, subject: e.target.value };
                    setSteps(next);
                  }}
                  placeholder="Subject line"
                />
                <TextArea
                  className={cn(
                    "min-h-[120px] resize-y bg-slate-50 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25",
                  )}
                  value={s.body}
                  onChange={(e) => {
                    const next = steps.slice();
                    next[idx] = { ...next[idx]!, body: e.target.value };
                    setSteps(next);
                  }}
                  placeholder="Use {{name}}, {{company}}, {{keyword}}, {{location}}, {{website}}"
                />
              </div>
            </div>
          ))}

          {error ? <div className="text-sm text-red-600">{error}</div> : null}

          <div>
            <Button type="button" onClick={createCampaign} disabled={pending || !name.trim()}>
              Save campaign
            </Button>
          </div>
        </div>
      </GlassCard>

      <CampaignPreview campaignName={name} steps={steps} />

      <div className="grid gap-4">
        {sorted.map((c) => (
          <GlassCard key={c.id} padding="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold text-slate-900">{c.name}</div>
                <div className="mt-1 text-xs text-slate-500">Updated {c.updatedAt.toISOString().slice(0, 10)}</div>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {c.steps.map((st) => (
                <div key={st.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-medium text-slate-600">Day {st.dayOffset}</div>
                  <div className="mt-1 text-sm text-slate-900">{st.subject}</div>
                  <pre className="mt-2 whitespace-pre-wrap text-xs text-slate-600">{st.body}</pre>
                </div>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
