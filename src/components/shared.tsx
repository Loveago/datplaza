import * as React from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  className,
}: {
  title: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-[#D8DFEE] bg-white p-5 transition-colors hover:border-[#B8C5E0] dark:border-[#242E47] dark:bg-[#0E1320] dark:hover:border-[#344266]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
            {title}
          </p>
          <div className="mt-1.5 break-all font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-[#F1F5FF] tabular-nums">
            {value}
          </div>
          {hint && (
            <div className="mt-2.5 flex items-center text-xs font-medium text-[#4F5D78] dark:text-[#8F9EBC]">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EAEEF7] px-2.5 py-0.5 text-[11px] font-medium text-[#4F5D78] dark:bg-[#161D31] dark:text-[#8F9EBC]">
                {hint}
              </span>
            </div>
          )}
        </div>
        {Icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-center rounded-xl border border-dashed border-[#D8DFEE] bg-[#F4F6FB] p-6 dark:border-[#242E47] dark:bg-[#0E1320]/60">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D8DFEE] bg-[#EAEEF7] text-[#4F5D78] dark:border-[#242E47] dark:bg-[#161D31] dark:text-[#8F9EBC]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <p className="font-display text-base font-bold text-[#0B1220] dark:text-[#F1F5FF]">{title}</p>
      {description && (
        <p className="max-w-sm text-xs sm:text-sm text-[#4F5D78] dark:text-[#8F9EBC] leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent",
        className
      )}
      role="status"
      aria-label="Loading"
    />
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-1">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#4F5D78] dark:text-[#8F9EBC]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
    </div>
  );
}
