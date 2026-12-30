import * as React from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatGHS } from "@/lib/types";
import {
  Zap,
  ShoppingCart,
  ShieldCheck,
  BarChart3,
  Plus,
  ChevronRight,
  Headphones,
  Wallet,
  CheckCircle2,
  ArrowUpRight,
  Clock,
  RotateCcw,
  XCircle,
  Ban,
  Hourglass,
  TrendingUp,
} from "lucide-react";
import { DashboardSalesChart } from "@/components/dashboard/dashboard-sales-chart";

export const dynamic = "force-dynamic";

function getStatusPillClass(status: string) {
  switch (status) {
    case "SUCCESS":
    case "COMPLETED":
      return "bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border-[#1D4ED8]/20 dark:border-[#3B82F6]/30";
    case "PENDING":
    case "PROCESSING":
      return "bg-[#FEF3C7] text-[#92400E] dark:bg-[#F59E0B]/15 dark:text-[#F59E0B] border-[#D97706]/20 dark:border-[#F59E0B]/30";
    case "FAILED":
    case "CANCELLED":
    case "REFUNDED":
      return "bg-[#DC2626]/10 text-[#DC2626] dark:bg-[#EF4444]/15 dark:text-[#EF4444] border-[#DC2626]/20 dark:border-[#EF4444]/30";
    default:
      return "bg-[#EAEEF7] text-[#4F5D78] dark:bg-[#161D31] dark:text-[#8F9EBC] border-[#D8DFEE] dark:border-[#242E47]";
  }
}

function getNetworkAccent(network: string) {
  switch (network) {
    case "MTN":
      return "bg-[#FEF3C7] text-[#92400E] dark:bg-[#F59E0B]/15 dark:text-[#F59E0B] border-[#D97706]/25";
    case "TELECEL":
      return "bg-[#DC2626]/10 text-[#DC2626] dark:text-[#EF4444] border-[#DC2626]/25";
    case "AIRTELTIGO":
      return "bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border-[#1D4ED8]/25";
    default:
      return "bg-[#EAEEF7] text-[#4F5D78] dark:bg-[#161D31] dark:text-[#8F9EBC] border-[#D8DFEE] dark:border-[#242E47]";
  }
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const orderScope =
    user.role === "ADMIN" || user.role === "MANAGER" ? {} : { userId: user.id };

  const [
    statusGroups,
    userBalance,
    recentOrders,
    popularPackages,
  ] = await Promise.all([
    prisma.order.groupBy({
      by: ["status"],
      where: orderScope,
      _count: { _all: true },
      _sum: { amount: true },
    }),
    user.balance,
    prisma.order.findMany({
      where: orderScope,
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.dataPackage.findMany({
      where: { active: true, network: "MTN" },
      orderBy: { gbAmount: "asc" },
      take: 4,
    }),
  ]);

  const counts: Record<string, number> = {};
  const sums: Record<string, number> = {};
  let totalOrders = 0;
  for (const g of statusGroups) {
    const c = g._count._all;
    counts[g.status] = c;
    sums[g.status] = Number(g._sum.amount || 0);
    totalOrders += c;
  }

  const totalSales = (sums["SUCCESS"] ?? 0) + (sums["COMPLETED"] ?? 0);
  const completedOrders = (counts["SUCCESS"] ?? 0) + (counts["COMPLETED"] ?? 0);
  const processingOrders = counts["PROCESSING"] ?? 0;
  const failedOrders = counts["FAILED"] ?? 0;
  const refundedOrders = counts["REFUNDED"] ?? 0;
  const pendingOrders = counts["PENDING"] ?? 0;
  const cancelledOrders = counts["CANCELLED"] ?? 0;

  return (
    <div className="space-y-5">
      {/* ── COMPACT HEADER BAR ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
              Hi, {user.username || user.name || "Friend"}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4ED8]/25 dark:border-[#3B82F6]/30 bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#1D4ED8] dark:text-[#3B82F6]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6]" />
              Online
            </span>
          </div>
          <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC] mt-0.5">
            Check your money, recent orders, and data sales on DataPlaza.
            {user.createdAt && (
              <span className="ml-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#4F5D78] dark:text-[#8F9EBC]">
                · Joined{" "}
                <span className="font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                  {new Date(user.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/dashboard/send"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] px-3 py-2 text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] transition-colors"
          >
            <ShoppingCart className="h-3.5 w-3.5 text-[#4F5D78] dark:text-[#8F9EBC]" />
            <span>Send to Many</span>
          </Link>
          <Link
            href="/dashboard/buy-now"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-3.5 py-2 text-xs font-semibold text-white dark:text-white transition-colors"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Buy Data</span>
          </Link>
          <Link
            href="/dashboard/afa"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D97706]/30 bg-[#FEF3C7] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/15 hover:bg-[#FDE68A]/70 px-3 py-2 text-xs font-semibold text-[#92400E] dark:text-[#FBBF24] transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>AFA Sign Up</span>
          </Link>
        </div>
      </div>

      {/* ── KPI STRIP (8 COMPACT METRICS) ─────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">Total Sales</span>
            <TrendingUp className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#0B1220] dark:text-[#F1F5FF] truncate">
            {formatGHS(totalSales)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">All Orders</span>
            <ShoppingCart className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#0B1220] dark:text-[#F1F5FF]">
            {totalOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">Sent</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#1D4ED8] dark:text-[#3B82F6]">
            {completedOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">Sending</span>
            <Clock className="h-3.5 w-3.5 text-[#D97706] dark:text-[#F59E0B]" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#D97706] dark:text-[#F59E0B]">
            {processingOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">Failed</span>
            <XCircle className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#DC2626] dark:text-[#EF4444]">
            {failedOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">Refunded</span>
            <RotateCcw className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#DC2626] dark:text-[#EF4444]">
            {refundedOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">Waiting</span>
            <Hourglass className="h-3.5 w-3.5 text-[#D97706] dark:text-[#F59E0B]" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#D97706] dark:text-[#F59E0B]">
            {pendingOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">Cancelled</span>
            <Ban className="h-3.5 w-3.5 text-[#4F5D78] dark:text-[#8F9EBC]" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#4F5D78] dark:text-[#8F9EBC]">
            {cancelledOrders.toLocaleString()}
          </div>
        </div>
      </div>

      {/* ── MAIN 12-COL GRID ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT COLUMN (8 COLS): CHART + RECENT ORDERS + POPULAR BUNDLES */}
        <div className="lg:col-span-8 space-y-5">
          {/* Sales Chart Card */}
          <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-5">
            <DashboardSalesChart />
          </div>

          {/* Recent Orders Table */}
          <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#D8DFEE] dark:border-[#242E47]">
              <div>
                <h2 className="text-sm font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                  Recent Orders
                </h2>
                <p className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                  Your latest data orders
                </p>
              </div>
              <Link
                href="/dashboard/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#3B82F6] hover:underline"
              >
                <span>See all</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentOrders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] text-[10px] font-semibold uppercase tracking-wider text-[#4F5D78] dark:text-[#8F9EBC]">
                      <th className="py-2.5 px-4">Order</th>
                      <th className="py-2.5 px-3">Phone</th>
                      <th className="py-2.5 px-3">Network</th>
                      <th className="py-2.5 px-3">Data</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8DFEE] dark:divide-[#242E47] text-xs">
                    {recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-[#F4F6FB] dark:hover:bg-[#161D31]/50 transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                          #{order.id}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums font-medium text-[#0B1220] dark:text-[#F1F5FF]">
                          {order.phoneNumber}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getNetworkAccent(order.network)}`}
                          >
                            {order.network}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-[#0B1220] dark:text-[#F1F5FF]">
                          {order.gbAmount}GB
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-[#0B1220] dark:text-[#F1F5FF]">
                          {formatGHS(order.amount)}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusPillClass(order.status)}`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-8 text-center text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                No orders yet.{" "}
                <Link
                  href="/dashboard/buy-now"
                  className="font-semibold text-[#1D4ED8] dark:text-[#3B82F6] hover:underline"
                >
                  Buy your first data plan
                </Link>
              </div>
            )}
          </div>

          {/* Popular Plans Row */}
          <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                  Popular MTN Plans
                </h3>
                <p className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                  Most bought data plans
                </p>
              </div>
              <Link
                href="/dashboard/packages"
                className="text-xs font-semibold text-[#1D4ED8] dark:text-[#3B82F6] hover:underline flex items-center gap-1"
              >
                <span>All plans</span>
                <span>→</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {popularPackages.length > 0 ? (
                popularPackages.map((pkg) => (
                  <Link
                    key={pkg.id}
                    href={`/dashboard/buy-now?packageId=${pkg.id}&network=${pkg.network}`}
                    className="group rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] p-3 flex items-center justify-between hover:border-[#1D4ED8]/50 dark:hover:border-[#3B82F6]/50 transition-colors"
                  >
                    <div>
                      <div className="inline-flex items-center rounded-full bg-[#FEF3C7] text-[#92400E] dark:bg-[#F59E0B]/15 dark:text-[#F59E0B] px-2 py-0.5 text-[10px] font-mono font-bold">
                        {pkg.gbAmount}GB
                      </div>
                      <div className="text-xs font-mono font-bold tabular-nums text-[#0B1220] dark:text-[#F1F5FF] mt-1.5">
                        {formatGHS(pkg.retailPriceGHS ?? 10)}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] group-hover:text-[#1D4ED8] dark:group-hover:text-[#3B82F6] group-hover:translate-x-0.5 transition-all" />
                  </Link>
                ))
              ) : (
                <>
                  {[
                    { gb: 1, price: "GHS 10.00" },
                    { gb: 2, price: "GHS 20.00" },
                    { gb: 5, price: "GHS 50.00" },
                    { gb: 10, price: "GHS 80.00" },
                  ].map((item) => (
                    <Link
                      key={item.gb}
                      href="/dashboard/buy-now?network=MTN"
                      className="group rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] p-3 flex items-center justify-between hover:border-[#1D4ED8]/50 dark:hover:border-[#3B82F6]/50 transition-colors"
                    >
                      <div>
                        <div className="inline-flex items-center rounded-full bg-[#FEF3C7] text-[#92400E] dark:bg-[#F59E0B]/15 dark:text-[#F59E0B] px-2 py-0.5 text-[10px] font-mono font-bold">
                          {item.gb}GB
                        </div>
                        <div className="text-xs font-mono font-bold tabular-nums text-[#0B1220] dark:text-[#F1F5FF] mt-1.5">
                          {item.price}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] group-hover:text-[#1D4ED8] dark:group-hover:text-[#3B82F6]" />
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4 COLS): COMPACT WALLET ACTION CARD + QUICK ACTIONS + SUPPORT */}
        <div className="lg:col-span-4 space-y-5">
          {/* Compact Wallet Action Card */}
          <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-[#4F5D78] dark:text-[#8F9EBC]">
                <Wallet className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                <span>My Balance</span>
              </div>
              <Link
                href="/dashboard/billing"
                className="inline-flex items-center gap-1 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-3 py-1.5 text-xs font-semibold text-white dark:text-white transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Money</span>
              </Link>
            </div>

            <div className="text-3xl font-bold font-mono tabular-nums tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
              {formatGHS(userBalance)}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#D8DFEE] dark:border-[#242E47]">
              <Link
                href="/dashboard/billing"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] py-2 text-xs font-medium text-[#0B1220] dark:text-[#F1F5FF] hover:border-[#1D4ED8]/40 dark:hover:border-[#3B82F6]/40 transition-colors"
              >
                <span>MoMo Top Up</span>
              </Link>
              <Link
                href="/dashboard/transactions"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] py-2 text-xs font-medium text-[#0B1220] dark:text-[#F1F5FF] hover:border-[#1D4ED8]/40 dark:hover:border-[#3B82F6]/40 transition-colors"
              >
                <Clock className="h-3.5 w-3.5 text-[#4F5D78] dark:text-[#8F9EBC]" />
                <span>History</span>
              </Link>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-5 space-y-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#4F5D78] dark:text-[#8F9EBC]">
                Quick Links
              </h3>
            </div>

            <div className="space-y-2">
              <Link
                href="/dashboard/buy-now"
                className="group flex items-center justify-between p-3 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] hover:border-[#1D4ED8]/50 dark:hover:border-[#3B82F6]/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#3B82F6]">
                    <Zap className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                      Buy Data
                    </div>
                    <div className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                      Send to one phone number
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] group-hover:text-[#1D4ED8] dark:group-hover:text-[#3B82F6] group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                href="/dashboard/send"
                className="group flex items-center justify-between p-3 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] hover:border-[#1D4ED8]/50 dark:hover:border-[#3B82F6]/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#3B82F6]">
                    <ShoppingCart className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                      Send to Many
                    </div>
                    <div className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                      Paste numbers or upload CSV
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] group-hover:text-[#1D4ED8] dark:group-hover:text-[#3B82F6] group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                href="/dashboard/mtn-verification"
                className="group flex items-center justify-between p-3 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] hover:border-[#D97706]/50 dark:hover:border-[#F59E0B]/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#D97706] dark:text-[#F59E0B]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                      Check MTN
                    </div>
                    <div className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                      Check if a number can receive data
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] group-hover:text-[#D97706] dark:group-hover:text-[#F59E0B] group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                href="/dashboard/reports"
                className="group flex items-center justify-between p-3 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] hover:border-[#1D4ED8]/50 dark:hover:border-[#3B82F6]/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAEEF7] dark:bg-[#0E1320] text-[#0B1220] dark:text-[#F1F5FF] border border-[#D8DFEE] dark:border-[#242E47]">
                    <BarChart3 className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                      Reports
                    </div>
                    <div className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                      Download and check your sales
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] group-hover:text-[#1D4ED8] dark:group-hover:text-[#3B82F6] group-hover:translate-x-0.5 transition-all" />
              </Link>
            </div>
          </div>

          {/* Carrier Card */}
          <div className="rounded-2xl border border-[#D97706]/30 dark:border-[#F59E0B]/30 bg-[#FEF3C7]/60 dark:bg-[#F59E0B]/10 p-5 space-y-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#92400E] dark:text-[#F59E0B]">
                Fast Delivery
              </span>
              <h4 className="text-base font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                MTN Data Plans
              </h4>
              <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                Low prices with quick delivery.
              </p>
            </div>

            <Link
              href="/dashboard/buy-now?network=MTN"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] dark:bg-[#F59E0B] dark:hover:bg-[#D97706] text-white dark:text-white font-semibold text-xs px-3.5 py-2 transition-colors"
            >
              <span>Buy MTN</span>
              <span>→</span>
            </Link>
          </div>

          {/* Support Card */}
          <Link
            href="/admin/chat"
            className="group flex items-center justify-between p-4 rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] hover:border-[#1D4ED8]/40 dark:hover:border-[#3B82F6]/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#3B82F6]">
                <Headphones className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                  Need help?
                </div>
                <div className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                  Chat with DataPlaza Support
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] group-hover:text-[#1D4ED8] dark:group-hover:text-[#3B82F6] group-hover:translate-x-0.5 transition-all" />
          </Link>
        </div>
      </div>
    </div>
  );
}
