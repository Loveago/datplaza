"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function Dialog({ open, onClose, title, description, children, className }: DialogProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-hidden">
      <div
        className="fixed inset-0 bg-[#0B1220]/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col rounded-xl border border-[#D8DFEE] bg-white shadow-xl dark:border-[#242E47] dark:bg-[#0E1320]",
          className
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#D8DFEE] p-4 sm:p-5 dark:border-[#242E47]">
          <div>
            {title && (
              <h2 className="font-display text-base font-semibold leading-none text-[#0B1220] dark:text-[#F1F5FF]">{title}</h2>
            )}
            {description && (
              <p className="mt-1.5 text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
                {description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#4F5D78] hover:bg-[#EAEEF7] hover:text-[#0B1220] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:text-[#8F9EBC] dark:hover:bg-[#161D31] dark:hover:text-[#F1F5FF] dark:focus-visible:ring-[#3B82F6]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}
