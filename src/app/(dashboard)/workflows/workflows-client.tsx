"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Workflow } from "@/generated/prisma";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TextArea } from "@/components/ui/input";
import { TriggerLibrary } from "@/components/workflows/TriggerLibrary";
import { WorkflowVisualizer } from "@/components/workflows/WorkflowVisualizer";
import { WorkflowDebugPanel } from "@/components/workflows/WorkflowDebugPanel";
import { parseWorkflow } from "@/lib/workflows/parse-workflow";
import { cn } from "@/lib/utils";

type CampaignOption = { id: string; name: string };

export function WorkflowsClient({
  initialWorkflows,
  campaigns,
}: {
  initialWorkflows: Workflow[];
  campaigns: CampaignOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("Inbound automation");
  const [description, setDescription] = useState("Runs when a new lead is created.");
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);

  const exampleDefinition = useMemo(() => {
    const cid = campaignId || "REPLACE_CAMPAIGN_ID";
    return {
      version: 1,
      triggers: [{ type: "lead_created" }],
      steps: [
        { type: "send_email", templateId: cid, delayMinutes: 0 },
        { type: "wait", durationHours: 48 },
        {
          type: "condition",
          if: { type: "no_reply_within", hours: 48 },
          then: [{ type: "send_email", templateId: cid, stepDayOffset: 3 }],
        },
      ],
    };
  }, [campaignId]);

  const [definitionText, setDefinitionText] = useState(() => JSON.stringify(exampleDefinition, null, 2));

  const parsedDefinition = useMemo(() => parseWorkflow(definitionText), [definitionText]);

  async function createWorkflow() {
    setError(null);
    let definition: unknown;
    try {
      definition = JSON.parse(definitionText) as unknown;
    } catch {
      setError("Definition must be valid JSON.");
      return;
    }

    const res = await fetch("/api/workflows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description,
        enabled: true,
        definition,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not save workflow");
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-6">
      <GlassCard padding="p-6">
        <TriggerLibrary />
      </GlassCard>

      <GlassCard padding="p-6">
        <div className="text-sm font-medium text-slate-900">Pipeline preview</div>
        <p className="mt-1 text-xs text-slate-500">Parsed from the JSON editor below (invalid JSON shows empty).</p>
        <div className="mt-4">
          <WorkflowVisualizer triggers={parsedDefinition.triggers} steps={parsedDefinition.steps} />
        </div>
      </GlassCard>

      <GlassCard padding="p-6">
        <div className="text-sm font-medium text-slate-900">Create workflow</div>
        <p className="mt-1 text-sm text-slate-500">
          The engine understands triggers and step types. For production, enqueue long waits via the worker +
          Redis.
        </p>

        <div className="mt-4 grid gap-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <div className="text-xs text-slate-600">Name</div>
              <Input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <div className="text-xs text-slate-600">Primary campaign (for quick insert)</div>
              <select
                className="mt-1 h-10 w-full rounded-[10px] border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm"
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-600">Description</div>
            <Input className="mt-1" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setDefinitionText(JSON.stringify(exampleDefinition, null, 2))}
            >
              Insert example
            </Button>
          </div>

          <div>
            <div className="text-xs text-slate-600">Definition (JSON)</div>
            <TextArea
              className={cn(
                "mt-1 min-h-[300px] rounded-[10px] border border-slate-200 bg-slate-50 font-mono text-xs text-slate-800 transition-colors focus:border-indigo-500 focus:ring-indigo-500/25",
              )}
              value={definitionText}
              onChange={(e) => setDefinitionText(e.target.value)}
            />
          </div>

          {error ? <div className="text-sm text-red-600">{error}</div> : null}

          <Button type="button" onClick={createWorkflow} disabled={pending}>
            Save workflow
          </Button>
        </div>
      </GlassCard>

      <GlassCard padding="p-6">
        <WorkflowDebugPanel />
      </GlassCard>

      <div className="grid gap-4">
        {initialWorkflows.map((w) => (
          <GlassCard key={w.id} padding="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold text-slate-900">{w.name}</div>
                {w.description ? <div className="mt-1 text-sm text-slate-500">{w.description}</div> : null}
                <div className="mt-2 text-xs text-slate-500">
                  {w.enabled ? "Enabled" : "Disabled"} · Updated {w.updatedAt.toISOString().slice(0, 10)}
                </div>
              </div>
            </div>
            <pre className="mt-4 max-h-72 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              {JSON.stringify(w.definition, null, 2)}
            </pre>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
