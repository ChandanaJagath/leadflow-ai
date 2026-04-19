"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export type EmptyStateLeadsProps = {
  headline?: string;
  description?: string;
  buttonHref?: string;
  buttonLabel?: string;
};

export function EmptyStateLeads({
  headline = "No Leads Yet",
  description = "Start by scraping leads or importing a list to begin outreach campaigns.",
  buttonHref = "/dashboard",
  buttonLabel = "Add Leads",
}: EmptyStateLeadsProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
      <div
        className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-violet-50 text-3xl text-indigo-600 shadow-sm"
        aria-hidden
      >
        ◎
      </div>
      <h3 className="text-lg font-semibold tracking-tight text-slate-900">{headline}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">{description}</p>
      <Link href={buttonHref} className="mt-6">
        <Button type="button">{buttonLabel}</Button>
      </Link>
    </div>
  );
}
