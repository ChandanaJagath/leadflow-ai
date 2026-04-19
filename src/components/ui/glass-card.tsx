import { cn } from "@/lib/utils";

export function GlassCard({
  className,
  children,
  padding = "p-6",
}: {
  className?: string;
  children: React.ReactNode;
  padding?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[14px] border border-slate-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)]",
        padding,
        className,
      )}
    >
      {children}
    </div>
  );
}
