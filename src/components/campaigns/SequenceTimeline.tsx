export function SequenceTimeline() {
  const days = [1, 3, 7] as const;

  return (
    <div className="flex flex-wrap items-center gap-6">
      {days.map((d, i) => (
        <div key={d} className="flex items-center gap-6">
          {i > 0 ? (
            <span className="text-lg font-medium text-slate-400" aria-hidden>
              →
            </span>
          ) : null}
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow-sm">
            Day {d}
          </div>
        </div>
      ))}
    </div>
  );
}
