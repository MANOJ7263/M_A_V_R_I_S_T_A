import { cn } from "@/lib/utils";

type BadgeVariant =
  | "available"
  | "coming-soon"
  | "popular"
  | "new"
  | "assessment"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border",
        {
          "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800":
            variant === "available" || variant === "success",
          "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700":
            variant === "coming-soon",
          "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800":
            variant === "popular" || variant === "warning",
          "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800":
            variant === "new" || variant === "info",
          "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800":
            variant === "assessment",
          "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800":
            variant === "danger",
          "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700":
            variant === "neutral",
        },
        className
      )}
    >
      {variant === "available" && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" aria-hidden="true" />
      )}
      {variant === "coming-soon" && (
        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block" aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
