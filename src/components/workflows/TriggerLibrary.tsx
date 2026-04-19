"use client";

const TRIGGERS = [
  { id: "lead_created", label: "lead_created", hint: "When a new lead enters the workspace" },
  { id: "lead_replied", label: "lead_replied", hint: "When a lead sends a reply" },
  { id: "email_opened", label: "email_opened", hint: "When a tracked email is opened" },
  { id: "email_clicked", label: "email_clicked", hint: "When a link in an email is clicked" },
] as const;

export function TriggerLibrary() {
  return (
    <div>
      <div className="text-xs font-medium text-slate-600">Supported triggers (reference)</div>
      <div className="mt-2 grid grid-cols-2 gap-3">
        {TRIGGERS.map((t) => (
          <div
            key={t.id}
            className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-600 transition-colors hover:bg-slate-100"
          >
            <div className="font-mono text-[11px] text-slate-900">{t.label}</div>
            <div className="mt-1 leading-snug">{t.hint}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
