/**
 * SealBadge — reusable MSME / Startup India / ISO seal badge component.
 * Renders an accessible badge with icon and label, designed for trust bars,
 * footers, and certification pages.
 */

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export type SealVariant = "msme" | "startupindia" | "iso" | "neutral";

interface SealBadgeProps {
  /** Lucide icon component to render */
  icon: LucideIcon;
  /** Primary label text */
  label: string;
  /** Optional registration reference (e.g. Udyam number) */
  reference?: string;
  /** Visual variant — controls colour palette */
  variant?: SealVariant;
  /** Whether this seal is earned (false = greyed out "coming soon") */
  earned?: boolean;
  /** Dark background mode (for use inside navy sections) */
  dark?: boolean;
  className?: string;
  /** aria-label override — defaults to `${label}` */
  ariaLabel?: string;
}

const VARIANT_STYLES: Record<SealVariant, { light: string; dark: string }> = {
  msme: {
    light: "bg-teal-50 border-teal-200 text-teal-800",
    dark: "bg-white/8 border-white/15 text-teal-100",
  },
  startupindia: {
    light: "bg-teal-50 border-teal-200 text-teal-800",
    dark: "bg-white/8 border-white/15 text-teal-100",
  },
  iso: {
    light: "bg-slate-50 border-slate-200 text-slate-500",
    dark: "bg-white/5 border-white/10 text-slate-400",
  },
  neutral: {
    light: "bg-white border-slate-200 text-slate-700",
    dark: "bg-white/8 border-white/15 text-slate-200",
  },
};

export function SealBadge({
  icon: Icon,
  label,
  reference,
  variant = "neutral",
  earned = true,
  dark = false,
  className,
  ariaLabel,
}: SealBadgeProps) {
  const styles = VARIANT_STYLES[variant];
  const colorClass = dark ? styles.dark : styles.light;

  return (
    <div
      role="img"
      aria-label={ariaLabel ?? label}
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide transition-opacity",
        colorClass,
        !earned && "opacity-40",
        className
      )}
    >
      <Icon
        className="w-3.5 h-3.5 flex-shrink-0"
        aria-hidden="true"
      />
      <span>{label}</span>
      {reference && (
        <span className="font-mono opacity-60 text-[10px]">{reference}</span>
      )}
    </div>
  );
}
