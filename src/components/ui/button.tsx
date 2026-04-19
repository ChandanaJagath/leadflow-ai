import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "bg-[linear-gradient(135deg,#6366f1,#8b5cf6)] text-white shadow-[0_4px_14px_rgba(99,102,241,0.25)] hover:brightness-[1.03]",
  secondary:
    "bg-white text-[var(--text)] border border-slate-200 shadow-sm hover:bg-slate-50",
  ghost: "text-slate-600 hover:text-[var(--text)] hover:bg-slate-100",
  danger: "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-9 px-3 text-sm rounded-lg",
    md: "h-10 px-4 text-sm rounded-xl",
    lg: "h-11 px-6 text-sm rounded-xl",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition focus-ring disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
