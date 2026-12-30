"use client";

import * as React from "react";
import Link from "next/link";
import { PageHeader, EmptyState, Spinner } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { formatGHS } from "@/lib/types";
import {
  ShoppingBag,
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  EyeOff,
  Search,
} from "lucide-react";

interface GuestPackageRow {
  id: string;
  network: string;
  name: string;
  gbAmount: number;
  description: string | null;
  retailPriceGHS: number | null;
  active: boolean;
  sortOrder: number;
}

interface DraftState {
  price: string;
  active: boolean;
}

function networkBadgeClass(net: string) {
  const n = net.toUpperCase();
  if (n.includes("MTN"))
    return "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30";
  if (n.includes("TELECEL"))
    return "bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30";
  return "bg-blue-100 text-blue-900 border-blue-300 dark:bg-[#3B82F6]/15 dark:text-blue-300 dark:border-[#3B82F6]/30";
}

export default function AdminGuestStorePricesPage() {
  const { toast } = useToast();
  const [packages, setPackages] = React.useState<GuestPackageRow[]>([]);
  const [drafts, setDrafts] = React.useState<Record<string, DraftState>>({});
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [networkFilter, setNetworkFilter] = React.useState("ALL");
  const [query, setQuery] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/packages/guest-prices", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load guest store prices");
      const rows: GuestPackageRow[] = data.packages ?? [];
      setPackages(rows);
      const nextDrafts: Record<string, DraftState> = {};
      for (const p of rows) {
        nextDrafts[p.id] = {
          price: p.retailPriceGHS != null ? String(p.retailPriceGHS) : "",
          active: p.active,
        };
      }
      setDrafts(nextDrafts);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to load prices", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    load();
  }, [load]);

  const networks = React.useMemo(() => {
    const s = new Set<string>();
    for (const p of packages) s.add(p.network);
    return Array.from(s).sort();
  }, [packages]);

  const dirtyRows = React.useMemo(() => {
    return packages.filter((p) => {
      const d = drafts[p.id];
      if (!d) return false;
      const origPrice = p.retailPriceGHS != null ? String(p.retailPriceGHS) : "";
      const normDraft = d.price.trim();
      const priceChanged =
        (normDraft === "" ? null : Number(normDraft)) !==
        (origPrice === "" ? null : Number(origPrice));
      return priceChanged || d.active !== p.active;
    });
  }, [packages, drafts]);

  const visibleCount = React.useMemo(() => {
    return packages.filter((p) => {
      const d = drafts[p.id];
      const active = d ? d.active : p.active;
      const priceStr = d ? d.price.trim() : p.retailPriceGHS != null ? String(p.retailPriceGHS) : "";
      const priceNum = priceStr === "" ? 0 : Number(priceStr);
      return active && Number.isFinite(priceNum) && priceNum > 0;
    }).length;
  }, [packages, drafts]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return packages.filter((p) => {
      if (networkFilter !== "ALL" && p.network !== networkFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.network.toLowerCase().includes(q) ||
        String(p.gbAmount).includes(q)
      );
    });
  }, [packages, networkFilter, query]);

  const updateDraft = (id: string, patch: Partial<DraftState>) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const resetChanges = () => {
    const nextDrafts: Record<string, DraftState> = {};
    for (const p of packages) {
      nextDrafts[p.id] = {
        price: p.retailPriceGHS != null ? String(p.retailPriceGHS) : "",
        active: p.active,
      };
    }
    setDrafts(nextDrafts);
  };

  const saveChanges = async () => {
    if (dirtyRows.length === 0) return;

    const updates: Array<{ id: string; retailPriceGHS: number | null; active: boolean }> = [];
    for (const p of dirtyRows) {
      const d = drafts[p.id];
      const raw = d.price.trim();
      if (raw !== "") {
        const num = Number(raw);
        if (!Number.isFinite(num) || num < 0) {
          toast(`Invalid price for ${p.name}`, "error");
          return;
        }
        updates.push({ id: p.id, retailPriceGHS: num, active: d.active });
      } else {
        updates.push({ id: p.id, retailPriceGHS: null, active: d.active });
      }
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/packages/guest-prices", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      toast(`Saved ${data.count} guest store ${data.count === 1 ? "price" : "prices"}`, "success");
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to save prices", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guest Store Prices"
        description="Edit the public prices displayed on the homepage Buy Now guest store (/#buy-now). Bundles appear live when Active and priced above GHS 0."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/#buy-now"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] px-3 text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
              View Guest Store
            </Link>
            {dirtyRows.length > 0 && (
              <Button variant="outline" size="sm" onClick={resetChanges} disabled={saving}>
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Reset
              </Button>
            )}
            <Button
              size="sm"
              onClick={saveChanges}
              disabled={dirtyRows.length === 0 || saving}
              className="bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] text-white"
            >
              <Save className="h-3.5 w-3.5 mr-1" />
              {saving
                ? "Saving..."
                : dirtyRows.length > 0
                ? `Save ${dirtyRows.length} Change${dirtyRows.length === 1 ? "" : "s"}`
                : "All Saved"}
            </Button>
          </div>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-4">
          <div className="text-[11px] font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
            Live on Guest Store
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1D4ED8] dark:text-[#3B82F6]">
            {visibleCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-4">
          <div className="text-[11px] font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
            Total Data Plans
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0B1220] dark:text-[#F1F5FF]">
            {packages.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-4">
          <div className="text-[11px] font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
            Unsaved Edits
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#FF4F17] dark:text-[#FF6B3D]">
            {dirtyRows.length}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {["ALL", ...networks].map((net) => {
            const active = networkFilter === net;
            return (
              <button
                key={net}
                type="button"
                onClick={() => setNetworkFilter(net)}
                className={
                  active
                    ? "rounded-lg bg-[#1D4ED8] dark:bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    : "rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] px-3 py-1.5 text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF] cursor-pointer"
                }
              >
                {net === "ALL" ? "All Networks" : net}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#4F5D78] dark:text-[#8F9EBC]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by plan or GB..."
            className="h-9 w-full rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] pl-8 pr-3 text-xs text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#4F5D78] dark:placeholder:text-[#8F9EBC] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6]"
          />
        </div>
      </div>

      {/* Bulk Price Table */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No data plans found"
          description="Try clearing your search or switching the network filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] text-[#4F5D78] dark:text-[#8F9EBC]">
              <tr>
                <th className="px-4 py-3 font-semibold">Network</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Size</th>
                <th className="px-4 py-3 font-semibold">Guest Price (GHS)</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Show in Store</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8DFEE] dark:divide-[#242E47]">
              {filtered.map((pkg) => {
                const d = drafts[pkg.id] ?? {
                  price: pkg.retailPriceGHS != null ? String(pkg.retailPriceGHS) : "",
                  active: pkg.active,
                };
                const origPrice = pkg.retailPriceGHS != null ? String(pkg.retailPriceGHS) : "";
                const priceNum = d.price.trim() === "" ? 0 : Number(d.price);
                const isLive = d.active && Number.isFinite(priceNum) && priceNum > 0;
                const isDirty =
                  (d.price.trim() === "" ? null : Number(d.price)) !==
                    (origPrice === "" ? null : Number(origPrice)) ||
                  d.active !== pkg.active;

                return (
                  <tr
                    key={pkg.id}
                    className={
                      isDirty
                        ? "bg-blue-50/50 dark:bg-[#1D4ED8]/10"
                        : "hover:bg-[#F4F6FB]/70 dark:hover:bg-[#161D31]/60"
                    }
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${networkBadgeClass(
                          pkg.network
                        )}`}
                      >
                        {pkg.network}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                      {pkg.name}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#4F5D78] dark:text-[#8F9EBC]">
                      {pkg.gbAmount} GB
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="relative w-32">
                          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-mono text-[#4F5D78] dark:text-[#8F9EBC]">
                            ₵
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={d.price}
                            onChange={(e) => updateDraft(pkg.id, { price: e.target.value })}
                            placeholder="0.00"
                            className="h-8 w-full rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#070A12] pl-6 pr-2 font-mono text-xs font-semibold tabular-nums text-[#0B1220] dark:text-[#F1F5FF] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6]"
                          />
                        </div>
                        {isDirty && pkg.retailPriceGHS != null && (
                          <span className="text-[11px] font-mono text-[#4F5D78] dark:text-[#8F9EBC]">
                            was {formatGHS(pkg.retailPriceGHS)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {isLive ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-[#3B82F6]/15 px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                          <CheckCircle2 className="h-3 w-3" /> Live
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EAEEF7] dark:bg-[#161D31] px-2 py-0.5 text-[11px] font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
                          <EyeOff className="h-3 w-3" /> Hidden
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => updateDraft(pkg.id, { active: !d.active })}
                        aria-pressed={d.active}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          d.active
                            ? "bg-[#1D4ED8] dark:bg-[#3B82F6]"
                            : "bg-[#D8DFEE] dark:bg-[#242E47]"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            d.active ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
