import { cn } from "@/lib/utils";

type BadgeVariant =
  | "available"
  | "coming-soon"
  | "popular"
  | "new"
  | "assessment"
  | "neutral";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide",
        {
          "bg-emerald-50 text-emerald-700 border border-emerald-200":
            variant === "available",
          "bg-slate-100 text-slate-500 border border-slate-200":
            variant === "coming-soon",
          "bg-amber-100 text-amber-700 border border-amber-300":
            variant === "popular",
          "bg-teal-50 text-teal-700 border border-teal-200": variant === "new",
          "bg-indigo-50 text-indigo-700 border border-indigo-200":
            variant === "assessment",
          "bg-slate-100 text-slate-600 border border-slate-200":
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
