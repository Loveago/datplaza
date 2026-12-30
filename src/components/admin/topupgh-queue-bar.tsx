"use client";

import * as React from "react";
import { Layers, RefreshCw, Clock, ChevronDown, ChevronUp, Zap } from "lucide-react";

interface QueuedOrderItem {
  id: number;
  phoneNumber: string;
  network: string;
  gbAmount: number;
  createdAt: string;
}

interface QueueState {
  active: boolean;
  count: number;
  dispatchDelayMinutes: number;
  oldestOrderAt: string | null;
  nextDispatchAt: string | null;
  dueNow: boolean;
  orders: QueuedOrderItem[];
}

function formatCountdown(targetIso: string | null, nowMs: number): string {
  if (!targetIso) return "—";
  const diff = Math.max(0, Date.parse(targetIso) - nowMs);
  if (diff <= 0) return "Due now";
  const totalSec = Math.ceil(diff / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${String(secs).padStart(2, "0")}s` : `${secs}s`;
}

export function TopUpGhQueueBar({ refreshToken }: { refreshToken?: Date | null }) {
  const [queue, setQueue] = React.useState<QueueState | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [flushing, setFlushing] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  const flushNow = React.useCallback(async () => {
    setFlushing(true);
    try {
      await fetch("/api/admin/provider-apis/topupgh-queue", { method: "POST" });
    } catch {
      // ignore
    } finally {
      setFlushing(false);
    }
  }, []);

  const loadQueue = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/provider-apis/topupgh-queue", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setQueue(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadQueue();
    const timer = setInterval(() => void loadQueue(), 15000);
    return () => clearInterval(timer);
  }, [loadQueue, refreshToken]);

  React.useEffect(() => {
    if (!queue?.nextDispatchAt || queue.count === 0) return;
    const tick = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [queue?.nextDispatchAt, queue?.count]);

  if (!queue?.active) return null;

  const ready = queue.dueNow;
  const countdown = formatCountdown(queue.nextDispatchAt, nowMs);
  const delayMins = queue.dispatchDelayMinutes ?? 5;

  let pct = 0;
  if (queue.count > 0 && delayMins > 0 && queue.oldestOrderAt) {
    const elapsed = Math.max(0, nowMs - Date.parse(queue.oldestOrderAt));
    pct = Math.min(100, Math.round((elapsed / (delayMins * 60_000)) * 100));
  } else if (queue.count > 0 && ready) {
    pct = 100;
  }

  return (
    <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-3.5 sm:p-4 space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]">
            <Layers className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                GHConnect Wait Queue
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold font-mono ${
                  ready
                    ? "bg-blue-50 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]"
                    : "bg-[#FEF3C7] text-[#D97706] dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]"
                }`}
              >
                {ready ? <Zap className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                {queue.count} waiting
                {queue.count > 0 && !ready ? ` • ${countdown}` : ready ? " • ready now" : ""}
              </span>
            </div>
            <p className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
              {queue.count === 0
                ? `No orders waiting right now (timer: ${delayMins} min).`
                : ready
                  ? "Timer finished — waiting orders are ready to send together."
                  : `Sends all ${queue.count} waiting order(s) together in ${countdown} (${delayMins} min timer).`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {ready && queue.count > 0 && (
            <button
              type="button"
              onClick={async () => {
                await flushNow();
                await loadQueue();
              }}
              disabled={flushing}
              className="inline-flex items-center gap-1 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-3 py-1.5 text-[11px] font-semibold text-white dark:text-[#070A12] cursor-pointer disabled:opacity-50"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{flushing ? "Sending..." : "Send Now"}</span>
            </button>
          )}
          {queue.orders.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1220] dark:text-[#F1F5FF] cursor-pointer"
            >
              <span>{expanded ? "Hide" : "View"} ({queue.count})</span>
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadQueue()}
            disabled={loading}
            aria-label="Refresh GHConnect queue"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#1D4ED8] dark:hover:text-[#3B82F6] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Timer Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAEEF7] dark:bg-[#161D31]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            ready ? "bg-[#1D4ED8] dark:bg-[#3B82F6]" : "bg-[#D97706] dark:bg-[#F59E0B]"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Optional Queued Order Preview */}
      {expanded && queue.orders.length > 0 && (
        <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] divide-y divide-[#D8DFEE] dark:divide-[#242E47] max-h-48 overflow-y-auto text-xs">
          {queue.orders.map((o) => (
            <div key={o.id} className="flex items-center justify-between px-3 py-2 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono font-bold text-[#0B1220] dark:text-[#F1F5FF]">#{o.id}</span>
                <span className="font-mono text-[#4F5D78] dark:text-[#8F9EBC] truncate">{o.phoneNumber}</span>
              </div>
              <span className="shrink-0 font-semibold text-[#1D4ED8] dark:text-[#3B82F6]">
                {o.network} {o.gbAmount}GB
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
