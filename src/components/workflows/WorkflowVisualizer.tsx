"use client";

import { Fragment } from "react";
import { WorkflowStepCard } from "@/components/workflows/WorkflowStepCard";
import { cn } from "@/lib/utils";

function Arrow() {
  return (
    <div className="flex justify-center text-slate-400" aria-hidden>
      <span className="text-lg leading-none">↓</span>
    </div>
  );
}

function TriggerBlock({ t }: { t: unknown }) {
  const type =
    t && typeof t === "object" && "type" in t && typeof (t as { type: unknown }).type === "string"
      ? (t as { type: string }).type
      : "trigger";
  return (
    <div
      className={cn(
        "w-full max-w-md rounded-xl border border-slate-200 bg-white px-6 py-3 text-center text-sm text-slate-900 shadow-sm",
      )}
    >
      <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Trigger</div>
      <div className="mt-1 font-mono text-xs">{type}</div>
    </div>
  );
}

export type WorkflowVisualizerProps = {
  triggers: unknown[];
  steps: unknown[];
};

export function WorkflowVisualizer({ triggers, steps }: WorkflowVisualizerProps) {
  type Item = { kind: "trigger" | "step"; data: unknown; key: string };
  const items: Item[] = [
    ...triggers.map((t, i) => ({ kind: "trigger" as const, data: t, key: `tr-${i}` })),
    ...steps.map((s, i) => ({ kind: "step" as const, data: s, key: `st-${i}` })),
  ];

  if (!items.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-8 text-center text-sm text-slate-500">
        Add valid JSON with <span className="font-mono text-slate-800">triggers</span> and{" "}
        <span className="font-mono text-slate-800">steps</span> to see the pipeline.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {items.map((item, i) => (
        <Fragment key={item.key}>
          {i > 0 ? <Arrow /> : null}
          {item.kind === "trigger" ? <TriggerBlock t={item.data} /> : <WorkflowStepCard step={item.data} />}
        </Fragment>
      ))}
    </div>
  );
}
