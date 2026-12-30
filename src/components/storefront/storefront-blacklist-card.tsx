"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Ban, Plus, Trash2, Search, ShieldAlert } from "lucide-react";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";

interface BlacklistEntry {
  number: string;
  reason: string;
  addedBy: string;
  addedAt: string;
}

export function StorefrontBlacklistCard() {
  const { toast } = useToast();
  const [entries, setEntries] = useState<BlacklistEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [numbersInput, setNumbersInput] = useState("");
  const [reasonInput, setReasonInput] = useState("");
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  const load = useCallback(
    async (q = search) => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/storefront/blacklist${q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ""}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed");
        const json = await res.json();
        setEntries(Array.isArray(json.entries) ? json.entries : []);
        setTotal(Number(json.total ?? 0));
      } catch {
        toast("Could not load blocked numbers.", "error");
      } finally {
        setLoading(false);
      }
    },
    [search, toast]
  );

  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!numbersInput.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/storefront/blacklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numbers: numbersInput, reason: reasonInput.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Could not block number(s).", "error");
        return;
      }
      toast(
        `Blocked ${json.added} number(s) on your shop${json.duplicates ? `, ${json.duplicates} already blocked` : ""}${json.invalid ? `, ${json.invalid} invalid skipped` : ""}.`,
        json.added > 0 ? "success" : "info"
      );
      setNumbersInput("");
      setReasonInput("");
      await load(search);
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (number: string) => {
    if (!window.confirm(`Unblock ${number} on your shop?`)) return;
    setRemoving(number);
    try {
      const res = await fetch("/api/storefront/blacklist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numbers: [number] }),
      });
      if (!res.ok) {
        toast("Could not remove number.", "error");
        return;
      }
      toast(`Unblocked ${number}.`, "success");
      await load(search);
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <Ban className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              Shop Blocklist ({total})
            </h2>
            <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC] mt-0.5">
              Block phone numbers from buying on <strong>your shop only</strong>.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleAdd} className="space-y-2.5">
        <textarea
          rows={2}
          value={numbersInput}
          onChange={(e) => setNumbersInput(e.target.value)}
          placeholder="Enter phone number(s) to block (separated by comma, space, or new line)"
          className="w-full rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] p-3 text-xs font-mono text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#4F5D78]/60 outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6]"
        />
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={reasonInput}
            onChange={(e) => setReasonInput(e.target.value)}
            placeholder="Optional note (e.g. Fake dispute)"
            className="flex-1 h-10 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] px-3 text-xs text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#4F5D78]/60 outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6]"
          />
          <button
            type="submit"
            disabled={adding || !numbersInput.trim()}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 text-xs font-bold text-white disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            {adding ? "Blocking..." : "Block Number(s)"}
          </button>
        </div>
      </form>

      {total > 0 && (
        <div className="relative max-w-xs">
          <Search className="h-3.5 w-3.5 text-[#4F5D78] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              void load(e.target.value);
            }}
            placeholder="Search blocked numbers..."
            className="w-full h-9 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] pl-8 pr-3 text-xs text-[#0B1220] dark:text-[#F1F5FF]"
          />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-6">
          <Spinner className="h-5 w-5 text-[#1D4ED8] dark:text-[#3B82F6]" />
        </div>
      ) : entries.length === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-[#D8DFEE] dark:border-[#242E47] px-4 py-3 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>No numbers blocked on your shop yet.</span>
        </div>
      ) : (
        <div className="divide-y divide-[#D8DFEE] dark:divide-[#242E47] rounded-xl border border-[#D8DFEE] dark:border-[#242E47] overflow-hidden">
          {entries.map((entry) => (
            <div
              key={entry.number}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-[#EAEEF7]/60 dark:hover:bg-[#161D31]/60"
            >
              <div className="min-w-0">
                <p className="font-mono font-bold text-rose-700 dark:text-rose-400">
                  {entry.number}
                </p>
                <p className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC] truncate">
                  {entry.reason || "Blocked on this shop"} · Added {new Date(entry.addedAt).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                disabled={removing === entry.number}
                onClick={() => handleRemove(entry.number)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 cursor-pointer shrink-0"
              >
                <Trash2 className="h-3 w-3" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
