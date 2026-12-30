"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/** Right-side drawer panel, styled consistently with the Dialog primitive. */
export function Sheet({ open, onClose, title, description, children, footer, className }: SheetProps) {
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
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-[#0B1220]/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "fixed inset-y-0 right-0 z-10 flex w-full max-w-2xl flex-col border-l border-[#D8DFEE] bg-white shadow-xl dark:border-[#242E47] dark:bg-[#0E1320]",
          className
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#D8DFEE] p-5 dark:border-[#242E47]">
          <div className="min-w-0">
            {title && <h2 className="font-display text-base font-semibold leading-none text-[#0B1220] dark:text-[#F1F5FF]">{title}</h2>}
            {description && (
              <p className="mt-1.5 text-sm text-[#4F5D78] dark:text-[#8F9EBC]">{description}</p>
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
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <div className="border-t border-[#D8DFEE] p-4 dark:border-[#242E47]">{footer}</div>
        )}
      </div>
    </div>
  );
}