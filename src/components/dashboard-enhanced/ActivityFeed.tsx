const DEFAULT_ITEMS: { id: string; icon: string; text: string; time: string }[] = [
  { id: "1", icon: "↘", text: "New lead scraped (NY Dental Clinic)", time: "2m ago" },
  { id: "2", icon: "✉", text: "Email sent (Campaign #2)", time: "18m ago" },
  { id: "3", icon: "★", text: "Lead replied 🔥", time: "1h ago" },
  { id: "4", icon: "⚡", text: "Workflow triggered", time: "3h ago" },
];

export type ActivityFeedProps = {
  items?: { id: string; icon?: string; text: string; time: string }[];
  title?: string;
};

export function ActivityFeed({ items = DEFAULT_ITEMS, title = "Live activity" }: ActivityFeedProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] transition-all duration-200">
      <div className="text-sm font-medium text-slate-900">{title}</div>
      <p className="mt-1 text-xs text-slate-500">Latest signals across your workspace</p>
      <ul className="mt-4 space-y-3">
        {items.map((row) => (
          <li
            key={row.id}
            className="flex gap-3 rounded-xl border border-slate-100 border-l-2 border-l-indigo-400 bg-slate-50/80 py-3 pl-3 pr-3 transition-all duration-200 hover:bg-slate-100/80"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm text-indigo-600 shadow-sm"
              aria-hidden
            >
              {row.icon ?? "•"}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm text-slate-800">{row.text}</span>
                <span className="shrink-0 text-xs text-slate-500">{row.time}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
