"use client";

import { cn } from "@/lib/utils";

function labelForStep(step: Record<string, unknown>): { title: string; lines: string[] } {
  const type = typeof step.type === "string" ? step.type : "unknown";

  if (type === "send_email") {
    const lines: string[] = [];
    if (step.templateId != null) lines.push(`Campaign template: ${String(step.templateId)}`);
    if (step.delayMinutes != null) lines.push(`Delay: ${String(step.delayMinutes)} min`);
    if (step.stepDayOffset != null) lines.push(`Step day offset: ${String(step.stepDayOffset)}`);
    return { title: "send_email", lines: lines.length ? lines : ["Campaign template: —"] };
  }

  if (type === "wait") {
    const h = step.durationHours;
    return {
      title: "wait",
      lines: [typeof h === "number" ? `Wait ${h} hours` : "Wait (duration not set)"],
    };
  }

  if (type === "condition") {
    const lines: string[] = [];
    try {
      lines.push(`If: ${JSON.stringify(step.if)}`);
    } catch {
      lines.push("If: (condition)");
    }
    const then = step.then;
    if (Array.isArray(then)) {
      lines.push(`Then: ${then.length} nested step(s)`);
    }
    return { title: "condition", lines };
  }

  if (type === "add_tag" || type === "notify") {
    return { title: type, lines: [JSON.stringify(step)] };
  }

  return { title: type, lines: [JSON.stringify(step)] };
}

export function WorkflowStepCard({ step }: { step: unknown }) {
  if (!step || typeof step !== "object") {
    return (
      <div
        className={cn(
          "rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500",
        )}
      >
        Invalid step
      </div>
    );
  }

  const s = step as Record<string, unknown>;
  const { title, lines } = labelForStep(s);

  return (
    <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white px-4 py-3 text-left shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-900">{title}</div>
      <ul className="mt-2 space-y-1 text-xs text-slate-600">
        {lines.map((line, i) => (
          <li key={i} className="break-words font-mono">
            {line}
          </li>
        ))}
      </ul>
      {s.type === "condition" && Array.isArray(s.then) ? (
        <div className="mt-3 space-y-2 border-l border-slate-200 pl-3">
          {s.then.map((nested, idx) => (
            <WorkflowStepCard key={idx} step={nested} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
