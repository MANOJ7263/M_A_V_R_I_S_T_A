import { cn } from "@/lib/utils";
import { AlertTriangle, Info } from "lucide-react";

interface DisclaimerBoxProps {
  variant?: "warning" | "info" | "note";
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function DisclaimerBox({
  variant = "warning",
  title,
  children,
  className,
}: DisclaimerBoxProps) {
  return (
    <div
      role="note"
      aria-label={title || "Important notice"}
      className={cn(
        "flex gap-3 rounded-xl p-4 border text-sm leading-relaxed",
        {
          "bg-amber-50 border-amber-200 text-amber-800": variant === "warning",
          "bg-blue-50 border-blue-200 text-blue-800": variant === "info",
          "bg-slate-50 border-slate-200 text-slate-700": variant === "note",
        },
        className
      )}
    >
      <div className="flex-shrink-0 mt-0.5">
        {variant === "warning" && (
          <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
        )}
        {(variant === "info" || variant === "note") && (
          <Info className="w-4 h-4 text-blue-600" aria-hidden="true" />
        )}
      </div>
      <div>
        {title && <p className="font-semibold mb-1">{title}</p>}
        <p>{children}</p>
      </div>
    </div>
  );
}
