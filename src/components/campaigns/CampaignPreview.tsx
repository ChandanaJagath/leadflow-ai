"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

const SAMPLE = {
  name: "John",
  company: "Acme Corp",
  keyword: "dental clinic",
  location: "New York",
  website: "https://example.com",
} as const;

function applyVars(text: string) {
  return text
    .replace(/\{\{name\}\}/gi, SAMPLE.name)
    .replace(/\{\{company\}\}/gi, SAMPLE.company)
    .replace(/\{\{keyword\}\}/gi, SAMPLE.keyword)
    .replace(/\{\{location\}\}/gi, SAMPLE.location)
    .replace(/\{\{website\}\}/gi, SAMPLE.website);
}

export type PreviewStep = { dayOffset: number; subject: string; body: string };

export type CampaignPreviewProps = {
  campaignName: string;
  steps: PreviewStep[];
};

export function CampaignPreview({ campaignName, steps }: CampaignPreviewProps) {
  const blocks = useMemo(() => {
    return steps.map((s) => ({
      dayOffset: s.dayOffset,
      subject: applyVars(s.subject),
      body: applyVars(s.body),
    }));
  }, [steps]);

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] transition-all duration-200",
      )}
    >
      <div className="text-sm font-medium text-slate-900">Live preview</div>
      <p className="mt-1 text-xs text-slate-500">
        Example lead: {SAMPLE.name} · {SAMPLE.company} · {SAMPLE.keyword} · {SAMPLE.location}
      </p>
      {campaignName.trim() ? (
        <p className="mt-1 text-xs text-slate-600">Preview for draft: {campaignName}</p>
      ) : null}
      <div className="mt-4 space-y-4">
        {blocks.map((b) => (
          <div key={b.dayOffset} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-medium text-slate-600">Day {b.dayOffset}</div>
            <div className="mt-2 text-sm font-semibold text-slate-900">
              Subject: {b.subject.trim() ? b.subject : "—"}
            </div>
            <div className="mt-3 whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-600">
              {b.body.trim() ? b.body : "Body preview appears as you type…"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
