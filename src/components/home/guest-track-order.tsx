"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  XCircle,
} from "lucide-react";

interface TrackedOrder {
  id: number;
  phoneNumber: string;
  network: string;
  gbAmount: number;
  amount: number;
  status: string;
  reference: string;
  createdAt: string;
  completedAt: string | null;
}

function getStatusDisplay(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "SUCCESS" || s === "COMPLETED" || s === "DELIVERED") {
    return {
      label: "Data Sent",
      badgeClass:
        "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA] dark:border-[#3B82F6]/30",
      Icon: CheckCircle2,
    };
  }
  if (s === "FAILED" || s === "CANCELLED" || s === "REFUNDED") {
    return {
      label: s === "REFUNDED" ? "Refunded" : "Failed",
      badgeClass:
        "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
      Icon: XCircle,
    };
  }
  return {
    label: "Sending Data",
    badgeClass:
      "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] dark:bg-[#F59E0B]/15 dark:text-[#FBBF24] dark:border-[#F59E0B]/30",
    Icon: Clock,
  };
}

export function GuestTrackOrder() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<TrackedOrder[] | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      setError("Enter your phone number or order reference.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/public/track?q=${encodeURIComponent(q)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not check orders right now.");
        setOrders(null);
        return;
      }
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="track-order"
      className="border-t border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] px-4 sm:px-6 py-12 sm:py-16 scroll-mt-16"
    >
      <div className="mx-auto max-w-3xl">
        <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-5 sm:p-8">
          <div className="text-center max-w-lg mx-auto">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] px-3 py-1 text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA] mb-3">
              <Search className="h-3.5 w-3.5" />
              <span>Order Lookup</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
              Track Your Order
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
              Enter the phone number you bought data for, or your order reference.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mt-6 flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. 0241234567 or GUEST-..."
                aria-label="Phone number or order reference"
                className="h-11 w-full rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] pl-10 pr-3.5 text-sm font-mono text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#6B7A96] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#3B82F6]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="h-11 px-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <span>Track Order</span>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {orders !== null && (
            <div className="mt-6 space-y-3">
              {orders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] p-6 text-center">
                  <p className="text-sm font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                    No orders found
                  </p>
                  <p className="mt-1 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                    Double-check your phone number or reference and try again.
                  </p>
                </div>
              ) : (
                orders.map((order) => {
                  const st = getStatusDisplay(order.status);
                  const StatusIcon = st.Icon;
                  return (
                    <div
                      key={order.id}
                      className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                            {order.network} · {order.gbAmount}GB
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.badgeClass}`}
                          >
                            <StatusIcon className="h-3 w-3" />
                            <span>{st.label}</span>
                          </span>
                        </div>
                        <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC] font-mono truncate">
                          {order.phoneNumber} · {order.reference}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                        <span className="font-mono tabular-nums text-sm font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                          GHS {order.amount.toFixed(2)}
                        </span>
                        <span className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
