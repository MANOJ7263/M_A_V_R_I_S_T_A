import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-navy-950 disabled:opacity-50 disabled:cursor-not-allowed",
          {
            "bg-teal-600 text-white hover:bg-teal-700 active:bg-teal-800 shadow-sm hover:shadow-md":
              variant === "primary",
            "bg-navy-900 text-white hover:bg-navy-800 active:bg-navy-700 shadow-sm dark:bg-slate-100 dark:text-navy-950 dark:hover:bg-white":
              variant === "secondary",
            "bg-white text-navy-900 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 shadow-sm dark:bg-navy-900 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-navy-800":
              variant === "outline",
            "text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-md dark:text-teal-400 dark:hover:bg-white/10":
              variant === "ghost",
            "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm":
              variant === "danger",
          },
          {
            "text-sm px-3.5 py-2": size === "sm",
            "text-sm px-5 py-2.5": size === "md",
            "text-base px-7 py-3.5": size === "lg",
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
