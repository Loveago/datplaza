import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "success" | "warning" | "danger" | "info" | "muted" | "brand";

const variants: Record<Variant, string> = {
  default:
    "bg-[#EAEEF7] text-[#0B1220] border-[#D8DFEE] dark:bg-[#161D31] dark:text-[#F1F5FF] dark:border-[#242E47]",
  success:
    "bg-emerald-600/10 text-emerald-700 border-emerald-600/25 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30",
  warning:
    "bg-amber-600/10 text-amber-800 border-amber-600/25 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30",
  danger:
    "bg-red-600/10 text-red-700 border-red-600/25 dark:text-red-300 dark:bg-red-500/15 dark:border-red-500/30",
  info:
    "bg-[#1D4ED8]/10 text-[#1E40AF] border-[#1D4ED8]/25 dark:text-[#60A5FA] dark:bg-[#3B82F6]/15 dark:border-[#3B82F6]/30",
  muted:
    "bg-[#EAEEF7] text-[#4F5D78] border-[#D8DFEE] dark:bg-[#161D31] dark:text-[#8F9EBC] dark:border-[#242E47]",
  brand:
    "bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/25 dark:text-[#60A5FA] dark:bg-[#3B82F6]/15 dark:border-[#3B82F6]/30",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
