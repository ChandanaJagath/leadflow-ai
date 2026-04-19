import Link from "next/link";

const actions = [
  { href: "/leads", label: "Add Lead" },
  { href: "/campaigns", label: "Start Campaign" },
  { href: "/workflows", label: "Create Workflow" },
] as const;

export function QuickActions() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div>
        <div className="text-sm font-medium text-slate-900">Quick actions</div>
        <p className="text-xs text-slate-500">Jump back into revenue work</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
        {actions.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(99,102,241,0.25)] transition-all duration-200 hover:brightness-[1.03] active:scale-[0.99]"
          >
            {a.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
