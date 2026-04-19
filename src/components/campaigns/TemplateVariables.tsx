"use client";

import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";

const VARIABLES = ["{{name}}", "{{company}}", "{{keyword}}", "{{location}}", "{{website}}"] as const;

export function TemplateVariables() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = useCallback(async (token: string) => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(token);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  }, []);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
      <div className="text-xs font-medium text-slate-600">Insert variables (click to copy)</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {VARIABLES.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => copy(v)}
            className={cn(
              "cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-800 shadow-sm transition-colors hover:bg-slate-50",
              copied === v && "ring-2 ring-emerald-400/40",
            )}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
