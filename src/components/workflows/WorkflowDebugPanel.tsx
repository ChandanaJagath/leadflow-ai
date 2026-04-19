"use client";

const FAKE_LINES = [
  "Lead created → workflow triggered",
  "Email step executed",
  "Wait 48h scheduled",
] as const;

export function WorkflowDebugPanel() {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-600">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-700">Debug (sample)</div>
      <div className="mt-3 space-y-2">
        <div>
          <span className="text-slate-500">Last run:</span> <span className="text-emerald-600">—</span>
        </div>
        <div>
          <span className="text-slate-500">Steps executed:</span> <span className="text-slate-800">3 (simulated)</span>
        </div>
        <div>
          <span className="text-slate-500">Errors:</span> <span className="text-slate-800">none</span>
        </div>
      </div>
      <div className="mt-4 border-t border-slate-200 pt-3">
        <div className="text-[10px] uppercase tracking-wide text-slate-400">Log tail</div>
        <ul className="mt-2 space-y-1.5">
          {FAKE_LINES.map((line) => (
            <li key={line} className="text-[11px] leading-relaxed text-slate-700">
              ▸ {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
