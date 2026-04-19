"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

const nav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/leads", label: "Leads" },
  { href: "/campaigns", label: "Campaigns" },
  { href: "/workflows", label: "Workflows" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="relative z-10 flex h-full w-64 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)]">
      <div className="mb-8 px-2">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Business OS</div>
        <div className="mt-1 text-lg font-semibold text-slate-900">{APP_NAME}</div>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-[10px] px-3 py-2 text-sm font-medium text-slate-600 transition-colors",
                active
                  ? "bg-[#eef2ff] text-[#4f46e5] shadow-[inset_0_0_0_1px_rgba(99,102,241,0.12)]"
                  : "hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-slate-200 pt-4 text-xs text-slate-500">
        Isolated data per account · Multi-tenant
      </div>
    </aside>
  );
}
