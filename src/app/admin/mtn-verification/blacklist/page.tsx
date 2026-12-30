"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Ban,
  Globe,
  Plus,
  RefreshCw,
  Search,
  Store,
  Trash2,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";

interface BlacklistEntry {
  number: string;
  reason: string;
  addedBy: string;
  addedAt: string;
}

interface StorefrontOption {
  id: string;
  slug: string;
  name: string;
  status: string;
  user: { name: string | null; email: string } | null;
}

export default function BlacklistPage() {
  const { toast } = useToast();
  const [scope, setScope] = useState<"global" | "storefront">("global");
  const [storefronts, setStorefronts] = useState<StorefrontOption[]>([]);
  const [selectedStorefrontId, setSelectedStorefrontId] = useState<string>("");
  const [sfPickerOpen, setSfPickerOpen] = useState(false);
  const [sfSearch, setSfSearch] = useState("");

  const [entries, setEntries] = useState<BlacklistEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Add form
  const [numbersInput, setNumbersInput] = useState("");
  const [reasonInput, setReasonInput] = useState("");
  const [adding, setAdding] = useState(false);

  // Selection & delete
  const [selected, setSelected] = useState<string[]>([]);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/mtn-verification/blacklist?listStorefronts=1", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.storefronts && Array.isArray(json.storefronts)) {
          setStorefronts(json.storefronts);
          if (json.storefronts.length > 0 && !selectedStorefrontId) {
            setSelectedStorefrontId(json.storefronts[0].id);
          }
        }
      })
      .catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadEntries = useCallback(
    async (q = search, activeScope = scope, sfId = selectedStorefrontId) => {
      if (activeScope === "storefront" && !sfId) {
        setEntries([]);
        setTotal(0);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("search", q.trim());
        if (activeScope === "storefront" && sfId) params.set("storefrontId", sfId);
        const res = await fetch(
          `/api/admin/mtn-verification/blacklist?${params.toString()}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed");
        const json = await res.json();
        setEntries(Array.isArray(json.entries) ? json.entries : []);
        setTotal(Number(json.total ?? 0));
        setSelected((prev) =>
          prev.filter((n) => (json.entries || []).some((e: BlacklistEntry) => e.number === n))
        );
      } catch {
        toast("Could not load blocked numbers.", "error");
      } finally {
        setLoading(false);
      }
    },
    [search, scope, selectedStorefrontId, toast]
  );

  useEffect(() => {
    loadEntries(search, scope, selectedStorefrontId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, selectedStorefrontId]);

  const activeStorefront = storefronts.find((s) => s.id === selectedStorefrontId) || null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!numbersInput.trim()) return;
    if (scope === "storefront" && !selectedStorefrontId) {
      toast("Select a shop first.", "error");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/admin/mtn-verification/blacklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          numbers: numbersInput,
          reason: reasonInput.trim(),
          ...(scope === "storefront" ? { storefrontId: selectedStorefrontId } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Could not block numbers.", "error");
        return;
      }
      const targetLabel =
        scope === "storefront" && activeStorefront
          ? `on ${activeStorefront.name}`
          : "across all of DataPlaza";
      toast(
        `Added ${json.added} number(s) ${targetLabel}${json.duplicates ? `, ${json.duplicates} duplicate(s) skipped` : ""}${json.invalid ? `, ${json.invalid} invalid skipped` : ""}.`,
        json.added > 0 ? "success" : "info"
      );
      setNumbersInput("");
      setReasonInput("");
      await loadEntries(search, scope, selectedStorefrontId);
    } catch {
      toast("Error adding numbers to blocklist.", "error");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (numbers: string[]) => {
    if (numbers.length === 0) return;
    const ok = window.confirm(
      scope === "storefront" && activeStorefront
        ? `Remove ${numbers.length} number(s) from ${activeStorefront.name}'s blocklist?`
        : `Remove ${numbers.length} number(s) from the global blocklist? They will be able to buy data again.`
    );
    if (!ok) return;
    setRemoving(true);
    try {
      const res = await fetch("/api/admin/mtn-verification/blacklist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          numbers,
          ...(scope === "storefront" ? { storefrontId: selectedStorefrontId } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Could not remove numbers.", "error");
        return;
      }
      toast(`Removed ${json.removed} number(s) from blocklist.`, "success");
      setSelected([]);
      await loadEntries(search, scope, selectedStorefrontId);
    } finally {
      setRemoving(false);
    }
  };

  const allSelected = entries.length > 0 && entries.every((e) => selected.includes(e.number));

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/mtn-verification"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F5D78] hover:text-[#1D4ED8] dark:text-[#8F9EBC] dark:hover:text-[#3B82F6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Check MTN
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <Ban className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
                Phone Blocklist
              </h1>
              <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                Block numbers <strong>everywhere</strong> on DataPlaza, or on a <strong>single shop</strong> only.
              </p>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => loadEntries(search, scope, selectedStorefrontId)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D8DFEE] bg-white px-3 text-xs font-semibold text-[#0B1220] hover:bg-[#EAEEF7] dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:hover:bg-[#161D31] cursor-pointer shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh ({total})
        </button>
      </div>

      {/* Scope Toggle: Global vs Storefront-Specific */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-[#D8DFEE] bg-white p-3 dark:border-[#242E47] dark:bg-[#0E1320]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setScope("global");
              setSelected([]);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer",
              scope === "global"
                ? "bg-rose-600 text-white"
                : "text-[#4F5D78] hover:bg-[#EAEEF7] dark:text-[#8F9EBC] dark:hover:bg-[#161D31]"
            )}
          >
            <Globe className="h-3.5 w-3.5" />
            All Site (Global)
          </button>
          <button
            type="button"
            onClick={() => {
              setScope("storefront");
              setSelected([]);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer",
              scope === "storefront"
                ? "bg-[#1D4ED8] text-white dark:bg-[#3B82F6] dark:text-[#070A12]"
                : "text-[#4F5D78] hover:bg-[#EAEEF7] dark:text-[#8F9EBC] dark:hover:bg-[#161D31]"
            )}
          >
            <Store className="h-3.5 w-3.5" />
            One Shop Only
          </button>
        </div>

        {scope === "storefront" && (
          <div className="relative flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSfPickerOpen((v) => !v)}
              className="flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] px-3 text-left text-xs font-semibold text-[#0B1220] hover:border-[#1D4ED8] dark:border-[#242E47] dark:bg-[#070A12] dark:text-[#F1F5FF] dark:hover:border-[#3B82F6] cursor-pointer"
            >
              <span className="truncate">
                {activeStorefront
                  ? `${activeStorefront.name} (/${activeStorefront.slug}) — ${activeStorefront.user?.name || activeStorefront.user?.email || "Owner"}`
                  : "Select a shop..."}
              </span>
              <Search className="h-3.5 w-3.5 text-[#4F5D78] shrink-0" />
            </button>

            {sfPickerOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setSfPickerOpen(false)}
                />
                <div className="absolute left-0 right-0 top-11 z-50 rounded-xl border border-[#D8DFEE] bg-white shadow-xl overflow-hidden dark:border-[#242E47] dark:bg-[#0E1320]">
                  <div className="p-2 border-b border-[#D8DFEE] dark:border-[#242E47]">
                    <div className="relative">
                      <Search className="h-3.5 w-3.5 text-[#4F5D78] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        autoFocus
                        value={sfSearch}
                        onChange={(e) => setSfSearch(e.target.value)}
                        placeholder="Search shop name, link, or owner..."
                        className="w-full h-9 rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] pl-8 pr-3 text-sm sm:text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-[#242E47] dark:bg-[#070A12] dark:text-[#F1F5FF] dark:focus:border-[#3B82F6]"
                      />
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-[#D8DFEE] dark:divide-[#242E47]">
                    {storefronts
                      .filter((sf) => {
                        const q = sfSearch.trim().toLowerCase();
                        if (!q) return true;
                        const hay = `${sf.name} ${sf.slug} ${sf.user?.name || ""} ${sf.user?.email || ""}`.toLowerCase();
                        return hay.includes(q);
                      })
                      .map((sf) => {
                        const isActive = sf.id === selectedStorefrontId;
                        return (
                          <button
                            key={sf.id}
                            type="button"
                            onClick={() => {
                              setSelectedStorefrontId(sf.id);
                              setSelected([]);
                              setSfPickerOpen(false);
                              setSfSearch("");
                            }}
                            className={cn(
                              "flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] cursor-pointer",
                              isActive && "bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15"
                            )}
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-[#0B1220] dark:text-[#F1F5FF] truncate">
                                {sf.name}{" "}
                                <span className="font-mono font-normal text-[#4F5D78] dark:text-[#8F9EBC]">
                                  /{sf.slug}
                                </span>
                              </p>
                              <p className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC] truncate">
                                {sf.user?.name || "Owner"} · {sf.user?.email || ""}
                              </p>
                            </div>
                            {isActive && (
                              <span className="shrink-0 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6] px-2 py-0.5 text-[10px] font-bold text-white dark:text-[#070A12]">
                                Selected
                              </span>
                            )}
                          </button>
                        );
                      })}
                    {storefronts.filter((sf) => {
                      const q = sfSearch.trim().toLowerCase();
                      if (!q) return true;
                      return `${sf.name} ${sf.slug} ${sf.user?.name || ""} ${sf.user?.email || ""}`
                        .toLowerCase()
                        .includes(q);
                    }).length === 0 && (
                      <p className="px-4 py-6 text-center text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                        No shops matching &ldquo;{sfSearch}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Add single or bulk */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-[#D8DFEE] bg-white p-5 space-y-4 dark:border-[#242E47] dark:bg-[#0E1320]"
      >
        <div className="flex items-center gap-2">
          <Upload className="h-4 w-4 text-rose-500" />
          <h2 className="text-sm font-bold text-[#0B1220] dark:text-[#F1F5FF]">
            {scope === "storefront" && activeStorefront
              ? `Block Number(s) on ${activeStorefront.name} Only`
              : "Add Number(s) to Global Blocklist"}
          </h2>
        </div>
        <div className="space-y-3">
          <textarea
            rows={3}
            value={numbersInput}
            onChange={(e) => setNumbersInput(e.target.value)}
            placeholder={"Enter one number or paste many (separated by new line, comma, or space)\ne.g. 0241234567\n+233501234567\n0571234567"}
            className="w-full rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-3 text-xs font-mono text-[#0B1220] placeholder:text-[#4F5D78]/60 outline-none focus:border-[#1D4ED8] dark:border-[#242E47] dark:bg-[#070A12] dark:text-[#F1F5FF] dark:focus:border-[#3B82F6]"
          />
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={reasonInput}
              onChange={(e) => setReasonInput(e.target.value)}
              placeholder="Optional note (e.g. Fraud / Chargeback / Abuse)"
              className="flex-1 h-10 rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] px-3 text-xs text-[#0B1220] placeholder:text-[#4F5D78]/60 outline-none focus:border-[#1D4ED8] dark:border-[#242E47] dark:bg-[#070A12] dark:text-[#F1F5FF] dark:focus:border-[#3B82F6]"
            />
            <button
              type="submit"
              disabled={adding || !numbersInput.trim() || (scope === "storefront" && !selectedStorefrontId)}
              className={cn(
                "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer shrink-0",
                scope === "storefront"
                  ? "bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] dark:text-[#070A12]"
                  : "bg-rose-600 hover:bg-rose-700"
              )}
            >
              <Plus className="h-4 w-4" />
              {adding
                ? "Adding..."
                : scope === "storefront"
                ? "Block on Shop"
                : "Block Everywhere"}
            </button>
          </div>
        </div>
      </form>

      {/* Search & Bulk Remove */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-[#4F5D78] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              void loadEntries(e.target.value, scope, selectedStorefrontId);
            }}
            placeholder="Search number or note..."
            className="w-full h-10 rounded-xl border border-[#D8DFEE] bg-white pl-9 pr-3 text-xs text-[#0B1220] dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF]"
          />
        </div>
        {selected.length > 0 && (
          <button
            type="button"
            disabled={removing}
            onClick={() => handleRemove(selected)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-3.5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Selected ({selected.length})
          </button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#D8DFEE] bg-white dark:border-[#242E47] dark:bg-[#0E1320] overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-14">
            <Spinner className="h-6 w-6 text-[#1D4ED8] dark:text-[#3B82F6]" />
          </div>
        ) : entries.length === 0 ? (
          <div className="py-14 px-4 text-center space-y-1.5">
            <ShieldAlert className="mx-auto h-8 w-8 text-[#4F5D78]/40 dark:text-[#8F9EBC]/40" />
            <p className="text-sm font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
              {scope === "storefront" && activeStorefront
                ? `No numbers blocked on ${activeStorefront.name}`
                : "No globally blocked numbers"}
            </p>
            <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
              {scope === "storefront"
                ? "Numbers added here are blocked ONLY on the selected shop."
                : "Add any phone number above to block it across MTN, Telecel, and AirtelTigo everywhere on DataPlaza."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#D8DFEE] bg-[#EAEEF7] text-[11px] font-bold uppercase tracking-wider text-[#4F5D78] dark:border-[#242E47] dark:bg-[#161D31] dark:text-[#8F9EBC]">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={() =>
                        setSelected(allSelected ? [] : entries.map((e) => e.number))
                      }
                      className="rounded border-[#D8DFEE] accent-[#1D4ED8] cursor-pointer"
                    />
                  </th>
                  <th className="px-4 py-3">Phone Number</th>
                  <th className="px-4 py-3">Note</th>
                  <th className="px-4 py-3">Added By</th>
                  <th className="px-4 py-3">Date Added</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8DFEE] dark:divide-[#242E47]">
                {entries.map((entry) => (
                  <tr key={entry.number} className="hover:bg-[#EAEEF7]/50 dark:hover:bg-[#161D31]/50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selected.includes(entry.number)}
                        onChange={() =>
                          setSelected((prev) =>
                            prev.includes(entry.number)
                              ? prev.filter((n) => n !== entry.number)
                              : [...prev, entry.number]
                          )
                        }
                        className="rounded border-[#D8DFEE] accent-[#1D4ED8] cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-rose-700 dark:text-rose-400">
                      {entry.number}
                    </td>
                    <td className="px-4 py-3 text-[#0B1220] dark:text-[#F1F5FF]">
                      {entry.reason || "—"}
                    </td>
                    <td className="px-4 py-3 text-[#4F5D78] dark:text-[#8F9EBC]">{entry.addedBy}</td>
                    <td className="px-4 py-3 text-[#4F5D78] dark:text-[#8F9EBC] whitespace-nowrap">
                      {new Date(entry.addedAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={removing}
                        onClick={() => handleRemove([entry.number])}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#D8DFEE] px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:border-[#242E47] dark:text-rose-400 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
