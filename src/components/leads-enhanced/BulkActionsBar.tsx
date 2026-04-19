"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BulkActionsBarProps = {
  selectedCount: number;
  onSendCampaign: () => void;
  onMarkContacted: () => void;
  onMarkReplied: () => void;
  onExportCsv: () => void;
  onDeleteLeads: () => void;
  onSelectAll: () => void;
  onClear: () => void;
  campaignSelect: ReactNode;
  disabled?: boolean;
};

export function BulkActionsBar({
  selectedCount,
  onSendCampaign,
  onMarkContacted,
  onMarkReplied,
  onExportCsv,
  onDeleteLeads,
  onSelectAll,
  onClear,
  campaignSelect,
  disabled,
}: BulkActionsBarProps) {
  const btn =
    "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div
      className={cn(
        "sticky top-0 z-20 flex flex-col gap-3 rounded-xl border border-slate-200 bg-gradient-to-r from-indigo-50/80 to-violet-50/60 p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-900">{selectedCount} selected</span>
        <button type="button" className={btn} onClick={onSelectAll} disabled={disabled}>
          Select all
        </button>
        <button type="button" className={btn} onClick={onClear} disabled={disabled}>
          Clear
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
        <div className="flex flex-wrap items-center gap-2">{campaignSelect}</div>
        <div className="hidden h-6 w-px bg-slate-200 sm:block" aria-hidden />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={onSendCampaign} disabled={disabled}>
            Send Campaign
          </button>
          <button type="button" className={btn} onClick={onMarkContacted} disabled={disabled}>
            Mark Contacted
          </button>
          <button type="button" className={btn} onClick={onMarkReplied} disabled={disabled}>
            Mark Replied
          </button>
          <button type="button" className={btn} onClick={onExportCsv} disabled={disabled}>
            Export CSV
          </button>
          <button type="button" className={btn} onClick={onDeleteLeads} disabled={disabled}>
            Delete Leads
          </button>
        </div>
      </div>
    </div>
  );
}
