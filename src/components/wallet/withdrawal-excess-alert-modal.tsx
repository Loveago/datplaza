"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, ShieldAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExcessAlert {
  tier: 30 | 50;
  feePercent: 1 | 2;
  severity: "caution" | "severe";
  title: string;
  message: string;
  balanceGHS: number;
  minWithdrawalGHS: number;
  excessPercent: number;
}

export function WithdrawalExcessAlertModal({
  source,
}: {
  source: "storefront" | "affiliate";
}) {
  const [alert, setAlert] = useState<ExcessAlert | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/wallet/excess-alert?source=${source}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.alert) {
          setAlert(json.alert);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [source]);

  if (!alert) return null;
  const isSevere = alert.severity === "severe";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/70 backdrop-blur-xs p-4"
      onClick={() => setAlert(null)}
    >
      <div
        className={cn(
          "w-full max-w-md rounded-xl border p-6 space-y-4 bg-white dark:bg-[#0E1320]",
          isSevere
            ? "border-red-400/80 dark:border-red-500/50"
            : "border-amber-300/80 dark:border-amber-500/40"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                isSevere
                  ? "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400"
                  : "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
              )}
            >
              {isSevere ? (
                <ShieldAlert className="h-6 w-6" />
              ) : (
                <AlertTriangle className="h-6 w-6" />
              )}
            </div>
            <div>
              <span
                className={cn(
                  "inline-block rounded-lg px-2 py-0.5 text-[10px] font-black uppercase tracking-wider",
                  isSevere
                    ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                )}
              >
                {isSevere ? "High Fee Warning · 50%+ Above Min" : "Fee Notice · 30%+ Above Min"}
              </span>
              <h3 className="font-display mt-1 text-base font-bold text-[#0B1220] dark:text-[#F1F5FF] leading-snug">
                {alert.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAlert(null)}
            aria-label="Close alert"
            className="text-[#4F5D78] hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:text-[#F1F5FF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p
          className={cn(
            "rounded-lg border px-3.5 py-3 text-xs leading-relaxed",
            isSevere
              ? "border-red-200 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
              : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200"
          )}
        >
          {alert.message}
        </p>

        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
          <div className="rounded-lg border border-[#D8DFEE] bg-[#EAEEF7] px-3 py-2 dark:border-[#242E47] dark:bg-[#161D31]">
            <span className="block text-[10px] font-sans font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
              Min Cash Out
            </span>
            <strong className="text-[#0B1220] dark:text-[#F1F5FF]">
              GHS {alert.minWithdrawalGHS.toFixed(2)}
            </strong>
          </div>
          <div className="rounded-lg border border-[#D8DFEE] bg-[#EAEEF7] px-3 py-2 dark:border-[#242E47] dark:bg-[#161D31]">
            <span className="block text-[10px] font-sans font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
              Your Balance
            </span>
            <strong className={isSevere ? "text-red-600 dark:text-red-400" : "text-amber-700 dark:text-amber-300"}>
              GHS {alert.balanceGHS.toFixed(2)} (+{Math.floor(alert.excessPercent)}%)
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAlert(null)}
          className={cn(
            "w-full h-10 rounded-lg text-xs font-bold text-white cursor-pointer transition",
            isSevere
              ? "bg-red-600 hover:bg-red-700"
              : "bg-[#FF4F17] hover:bg-[#E03E0B]"
          )}
        >
          I Understand
        </button>
      </div>
    </div>
  );
}
