"use client";

import * as React from "react";
import { AlertTriangle, X } from "lucide-react";

interface PortedNumberWarningModalProps {
  open: boolean;
  phoneNumber: string;
  detectedNetwork: string;
  selectedNetwork: string;
  onCancel: () => void;
  onConfirmPorted: () => void;
}

export function PortedNumberWarningModal({
  open,
  phoneNumber,
  detectedNetwork,
  selectedNetwork,
  onCancel,
  onConfirmPorted,
}: PortedNumberWarningModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1220]/50 backdrop-blur-xs p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ported-warning-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-5 shadow-lg space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#D97706] dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="ported-warning-title"
                className="text-base font-bold text-[#0B1220] dark:text-[#F1F5FF]"
              >
                Did this number switch networks?
              </h3>
              <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                Number does not match the network you picked
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close warning"
            className="rounded-xl p-1.5 text-[#4F5D78] hover:bg-[#EAEEF7] hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:bg-[#161D31] dark:hover:text-[#F1F5FF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-xl border border-[#D97706]/30 dark:border-[#F59E0B]/30 bg-[#FEF3C7] dark:bg-[#F59E0B]/10 p-3.5 text-xs text-[#92400E] dark:text-[#FCD34D] space-y-1.5 leading-relaxed">
          <p>
            <strong className="font-mono">{phoneNumber}</strong> usually belongs to{" "}
            <strong>{detectedNetwork}</strong>, but you picked a{" "}
            <strong>{selectedNetwork}</strong> data plan.
          </p>
          <p>
            <strong>Warning:</strong> If this number has <strong>not switched</strong> to{" "}
            <strong>{selectedNetwork}</strong>, the order will fail and{" "}
            <strong>cannot be refunded</strong>.
          </p>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#161D31] px-4 text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#242E47] transition-colors cursor-pointer"
          >
            No, Go Back
          </button>
          <button
            type="button"
            onClick={onConfirmPorted}
            className="h-10 rounded-xl bg-[#D97706] hover:bg-[#B45309] dark:bg-[#F59E0B] dark:hover:bg-[#D97706] px-4 text-xs font-semibold text-white dark:text-white transition-colors cursor-pointer"
          >
            Yes, It Switched — Continue
          </button>
        </div>
      </div>
    </div>
  );
}
