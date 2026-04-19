import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-800 border-blue-200",
  CONTACTED: "bg-amber-50 text-amber-800 border-amber-200",
  REPLIED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  default: "bg-slate-100 text-slate-600 border-slate-200",
};

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: keyof typeof tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tone[variant] ?? tone.default,
        className,
      )}
    >
      {children}
    </span>
  );
}
