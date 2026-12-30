"use client";

import * as React from "react";
import Link from "next/link";
import { EmptyState, Spinner } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { formatGHS, formatDateTime } from "@/lib/types";
import {
  Users,
  Pencil,
  PlusCircle,
  MinusCircle,
  Ticket,
  Snowflake,
  ShieldAlert,
  CheckCircle2,
  Trash2,
  Clock,
  Copy,
  Check,
  Wallet,
  TrendingUp,
  Phone,
  MessageCircle,
} from "lucide-react";

function CopyRefButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);

  const onCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      title="Copy reference"
      className="inline-flex items-center p-0.5 text-[#4F5D78] hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:text-[#F1F5FF] transition"
    >
      {copied ? <Check className="h-3 w-3 text-blue-500" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}

function formatTenure(createdAt?: string | null): string {
  if (!createdAt) return "—";
  const createdMs = new Date(createdAt).getTime();
  if (Number.isNaN(createdMs)) return "—";
  const totalDays = Math.max(0, Math.floor((Date.now() - createdMs) / 86_400_000));
  if (totalDays === 0) return "Today";
  if (totalDays < 365) return `${totalDays} ${totalDays === 1 ? "day" : "days"}`;
  const years = Math.floor(totalDays / 365);
  const remDays = totalDays % 365;
  return remDays > 0 ? `${years}yr ${remDays} ${remDays === 1 ? "day" : "days"}` : `${years}yr`;
}

function formatJoinDate(createdAt?: string | null): string {
  if (!createdAt) return "—";
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function AffiliateLevelBadge({
  level = 0,
  label = "Main Agent",
}: {
  level?: number;
  label?: string;
}) {
  const styles =
    level === 0
      ? "bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/25 dark:bg-[#3B82F6]/10 dark:text-[#3B82F6] dark:border-[#3B82F6]/20"
      : level === 1
      ? "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20"
      : level === 2
      ? "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/20"
      : level === 3
      ? "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20"
      : "bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${styles}`}
    >
      {label}
    </span>
  );
}

export interface UserRow {
  id: string;
  name: string;
  username?: string | null;
  email: string;
  phone?: string | null;
  whatsappNumber?: string | null;
  role: string;
  status: string;
  balance: number;
  pricingProfileId: string | null;
  affiliateLevel?: number;
  affiliateLevelLabel?: string;
  isSubAgent?: boolean;
  _count: { orders: number };
  lastLoginAt: string | null;
  createdAt?: string | null;
  signupCodeUsage?: {
    signupCode: { code: string };
    usedAt: string;
  } | null;
  registrationPayment?: {
    id: string;
    reference: string | null;
    amount: number;
    status: string;
    note: string | null;
    paidAt: string | null;
    createdAt: string;
  } | null;
}

export function AdminUsersTable({
  data,
  loading,
  selectedIds = [],
  onSelect,
  onSelectAll,
  currentUserId,
  onEdit,
  onViewSales,
  onManualCredit,
  onManualDebit,
  onToggleFreeze,
  onActivate,
  onDelete,
}: {
  data: UserRow[];
  loading: boolean;
  selectedIds?: string[];
  onSelect?: (id: string) => void;
  onSelectAll?: () => void;
  currentUserId?: string;
  onEdit: (u: UserRow) => void;
  onViewSales?: (u: UserRow) => void;
  onManualCredit?: (u: UserRow) => void;
  onManualDebit?: (u: UserRow) => void;
  onToggleFreeze?: (u: UserRow) => void;
  onActivate?: (u: UserRow) => void;
  onDelete?: (u: UserRow) => void;
}) {
  if (loading) {
    return (
      <div className="flex justify-center py-12 rounded-xl border border-[#D8DFEE] bg-white dark:border-[#242E47] dark:bg-[#0E1320]">
        <Spinner className="h-6 w-6 text-[#1D4ED8] dark:text-[#3B82F6]" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#D8DFEE] bg-white dark:border-[#242E47] dark:bg-[#0E1320] overflow-hidden">
      {data.length === 0 ? (
        <EmptyState icon={Users} title="No users found" />
      ) : (
        <>
          {/* Mobile / Small Screen Card View (< lg) */}
          <div className="lg:hidden divide-y divide-[#D8DFEE] dark:divide-[#242E47]">
            {onSelectAll && (
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#EAEEF7] dark:bg-[#161D31] text-xs">
                <label className="flex items-center gap-2 font-medium text-[#4F5D78] dark:text-[#8F9EBC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.length > 0 && selectedIds.length === data.length}
                    onChange={onSelectAll}
                    aria-label="Select all users"
                    className="h-4 w-4 rounded border-[#D8DFEE] accent-[#1D4ED8] dark:border-[#242E47] dark:bg-[#0E1320]"
                  />
                  <span>Select All Users ({data.length})</span>
                </label>
                {selectedIds.length > 0 && (
                  <span className="font-semibold text-brand-600 dark:text-brand-400">
                    {selectedIds.length} selected
                  </span>
                )}
              </div>
            )}

            {data.map((u) => {
              const isSelected = selectedIds.includes(u.id);
              return (
                <div
                  key={u.id}
                  className={`p-4 space-y-3 transition ${
                    isSelected ? "bg-brand-50/40 dark:bg-brand-950/20" : ""
                  }`}
                >
                  {/* Card Header: Checkbox + Avatar + Name + Badges + Edit Button */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {onSelect && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onSelect(u.id)}
                          aria-label={`Select ${u.name}`}
                          className="h-4 w-4 shrink-0 rounded border-[#D8DFEE] accent-[#1D4ED8] dark:border-[#242E47] dark:bg-[#0E1320]"
                        />
                      )}
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8]/10 text-xs font-bold text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]">
                        {u.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-bold text-sm text-[#0B1220] dark:text-[#F1F5FF] truncate">
                            {u.name}
                          </p>
                          <span className="rounded-full bg-[#EAEEF7] px-2 py-0.5 text-[10px] font-bold text-[#4F5D78] dark:bg-[#161D31] dark:text-[#8F9EBC]">
                            {u.role}
                          </span>
                          <AffiliateLevelBadge
                            level={u.affiliateLevel}
                            label={u.affiliateLevelLabel}
                          />
                        </div>
                        {u.username && (
                          <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#3B82F6] truncate mt-0.5">
                            @{u.username}
                          </p>
                        )}
                        <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC] truncate mt-0.5">{u.email}</p>
                        {(u.phone || u.whatsappNumber) && (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] font-mono">
                            {u.phone && (
                              <span className="inline-flex items-center gap-1 text-[#4F5D78] dark:text-[#8F9EBC]">
                                <Phone className="h-3 w-3 opacity-70 shrink-0" />
                                {u.phone}
                              </span>
                            )}
                            {u.whatsappNumber && (
                              <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400">
                                <MessageCircle className="h-3 w-3 text-blue-500 shrink-0" />
                                {u.whatsappNumber}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Prominent Edit Profile Button on mobile card header */}
                    <Button
                      size="sm"
                      onClick={() => onEdit(u)}
                      className="shrink-0 h-8 px-3 text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-2xs cursor-pointer"
                      title="Edit user profile"
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                  </div>

                  {/* Card Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    {/* Status */}
                    <div className="rounded-xl bg-[#F4F6FB] p-2 dark:bg-[#070A12] border border-[#D8DFEE] dark:border-[#242E47]">
                      <span className="text-[10px] uppercase font-bold text-[#4F5D78] dark:text-[#8F9EBC] block mb-0.5">Status</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          u.status === "ACTIVE"
                            ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                            : u.status === "FROZEN"
                            ? "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20"
                            : u.status === "PENDING_PAYMENT"
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20"
                            : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                        }`}
                      >
                        {u.status === "FROZEN" && <Snowflake className="h-3 w-3 animate-pulse" />}
                        {u.status === "PENDING_PAYMENT" && <Clock className="h-3 w-3" />}
                        {u.status === "PENDING_PAYMENT" ? "Awaiting Payment" : u.status}
                      </span>
                    </div>

                    {/* Wallet Balance */}
                    <div className="rounded-xl bg-[#F4F6FB] p-2 dark:bg-[#070A12] border border-[#D8DFEE] dark:border-[#242E47]">
                      <span className="text-[10px] uppercase font-bold text-[#4F5D78] dark:text-[#8F9EBC] block mb-0.5">My Money</span>
                      <Link
                        href={`/admin/wallets?userId=${u.id}`}
                        className="inline-flex items-center gap-1 font-bold text-[#1D4ED8] dark:text-[#3B82F6] hover:underline"
                      >
                        <Wallet className="h-3.5 w-3.5" />
                        <span>{formatGHS(u.balance)}</span>
                      </Link>
                    </div>

                    {/* Joined At */}
                    <div className="rounded-xl bg-[#F4F6FB] p-2 dark:bg-[#070A12] border border-[#D8DFEE] dark:border-[#242E47]">
                      <span className="text-[10px] uppercase font-bold text-[#4F5D78] dark:text-[#8F9EBC] block mb-0.5">Joined</span>
                      <span className="font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                        {formatJoinDate(u.createdAt)}
                      </span>
                    </div>

                    {/* Days on App */}
                    <div className="rounded-xl bg-[#F4F6FB] p-2 dark:bg-[#070A12] border border-[#D8DFEE] dark:border-[#242E47]">
                      <span className="text-[10px] uppercase font-bold text-[#4F5D78] dark:text-[#8F9EBC] block mb-0.5">Days on App</span>
                      <span className="font-semibold font-mono text-[#1D4ED8] dark:text-[#3B82F6]">
                        {formatTenure(u.createdAt)}
                      </span>
                    </div>

                    {/* Registration Fee */}
                    <div className="rounded-xl bg-[#F4F6FB] p-2 dark:bg-[#070A12] border border-[#D8DFEE] dark:border-[#242E47] col-span-2">
                      <span className="text-[10px] uppercase font-bold text-[#4F5D78] dark:text-[#8F9EBC] block mb-0.5">Sign-Up Fee</span>
                      {u.registrationPayment ? (
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          {u.registrationPayment.status === "APPROVED" ? (
                            <span
                              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20"
                              title={u.registrationPayment.paidAt ? `Paid on ${formatDateTime(u.registrationPayment.paidAt)}` : undefined}
                            >
                              <CheckCircle2 className="h-2.5 w-2.5" /> Paid {formatGHS(u.registrationPayment.amount)}
                            </span>
                          ) : u.registrationPayment.status === "PENDING" ? (
                            <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
                              <Clock className="h-2.5 w-2.5" /> Pending {formatGHS(u.registrationPayment.amount)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400">
                              {u.registrationPayment.status}
                            </span>
                          )}
                          {u.registrationPayment.reference && (
                            <div className="flex items-center gap-1 text-[11px] font-mono text-[#4F5D78] dark:text-[#8F9EBC]">
                              <span className="truncate max-w-[140px]" title={u.registrationPayment.reference}>
                                {u.registrationPayment.reference}
                              </span>
                              <CopyRefButton text={u.registrationPayment.reference} />
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[#4F5D78] dark:text-[#8F9EBC] text-xs">Free</span>
                      )}
                    </div>
                  </div>

                  {/* Mobile Action Buttons Bar */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#D8DFEE] dark:border-[#242E47]">
                    {onViewSales && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onViewSales(u)}
                        className="h-8 px-2.5 text-xs font-semibold text-brand-700 border-brand-200 bg-brand-50/50 hover:bg-brand-100 dark:bg-brand-950/30 dark:border-brand-800 dark:text-brand-400"
                        title="View user sales analytics"
                      >
                        <TrendingUp className="h-3 w-3 mr-1 text-brand-600 dark:text-brand-400" /> Sales
                      </Button>
                    )}
                    {onManualCredit && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onManualCredit(u)}
                        className="h-8 px-2.5 text-xs font-semibold text-blue-700 border-blue-200 bg-blue-50/50 hover:bg-blue-100 dark:bg-blue-950/30 dark:border-blue-800 dark:text-blue-400"
                        title="Manual wallet credit"
                      >
                        <PlusCircle className="h-3 w-3 mr-1 text-blue-600" /> Credit
                      </Button>
                    )}
                    {onManualDebit && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onManualDebit(u)}
                        className="h-8 px-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 border-rose-200 dark:border-rose-900/40"
                        title="Manual wallet debit"
                      >
                        <MinusCircle className="h-3 w-3 mr-1 text-rose-600 dark:text-rose-400" /> Debit
                      </Button>
                    )}
                    {onToggleFreeze && u.role !== "ADMIN" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onToggleFreeze(u)}
                        className={`h-8 px-2.5 text-xs font-semibold ${
                          u.status === "FROZEN"
                            ? "text-amber-600 border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-500/10"
                            : "text-cyan-600 border-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-500/10"
                        }`}
                        title={u.status === "FROZEN" ? "Unfreeze user account" : "Freeze user account"}
                      >
                        <Snowflake className="h-3 w-3 mr-1" />
                        {u.status === "FROZEN" ? "Unfreeze" : "Freeze"}
                      </Button>
                    )}
                    {onActivate && u.status === "PENDING_PAYMENT" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onActivate(u)}
                        className="h-8 px-2.5 text-xs font-semibold text-blue-700 bg-blue-50 border-blue-300 hover:bg-blue-100 dark:bg-blue-950/30 dark:border-blue-700 dark:text-blue-400 shadow-sm"
                        title="Activate awaiting payment account"
                      >
                        <CheckCircle2 className="h-3 w-3 mr-1 text-blue-600 dark:text-blue-400" />
                        Activate
                      </Button>
                    )}
                    {onDelete && u.id !== currentUserId && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onDelete(u)}
                        className="h-8 px-2 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300 dark:text-rose-400 dark:border-rose-900/50 dark:hover:bg-rose-950/30 ml-auto"
                        title="Delete user account"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop / Large Screen Table View (lg+) */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#D8DFEE] text-xs text-[#4F5D78] dark:border-[#242E47] dark:text-[#8F9EBC] bg-[#EAEEF7] dark:bg-[#161D31]">
                  {onSelectAll && (
                    <th className="w-10 px-3 py-3 text-center whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={data.length > 0 && selectedIds.length === data.length}
                        onChange={onSelectAll}
                        aria-label="Select all users"
                        className="h-4 w-4 rounded border-[#D8DFEE] accent-[#1D4ED8] dark:border-[#242E47] dark:bg-[#0E1320]"
                      />
                    </th>
                  )}
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">User</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Role</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Sign-Up Fee</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Balance</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Invite Code</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Orders</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Joined / Days</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Last Login</th>
                  {/* Sticky Actions Header pinned to the right edge */}
                  <th className="sticky right-0 z-20 bg-[#EAEEF7] dark:bg-[#161D31] px-4 py-3 text-right font-semibold whitespace-nowrap shadow-[-8px_0_12px_-4px_rgba(0,0,0,0.06)] dark:shadow-[-8px_0_12px_-4px_rgba(0,0,0,0.4)]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8DFEE] dark:divide-[#242E47]">
                {data.map((u) => {
                  const isSelected = selectedIds.includes(u.id);
                  return (
                    <tr
                      key={u.id}
                      className={`group transition hover:bg-[#F4F6FB] dark:hover:bg-[#161D31]/60 ${
                        isSelected ? "bg-[#1D4ED8]/5 dark:bg-[#3B82F6]/10" : ""
                      }`}
                    >
                      {onSelect && (
                        <td className="w-10 px-3 py-3 text-center whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => onSelect(u.id)}
                            aria-label={`Select ${u.name}`}
                            className="h-4 w-4 rounded border-[#D8DFEE] accent-[#1D4ED8] dark:border-[#242E47] dark:bg-[#0E1320]"
                          />
                        </td>
                      )}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAEEF7] font-bold text-[#4F5D78] dark:bg-[#161D31] dark:text-[#8F9EBC] text-xs">
                            {u.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-[#0B1220] dark:text-[#F1F5FF] leading-tight">
                                {u.name}
                              </p>
                              <AffiliateLevelBadge
                                level={u.affiliateLevel}
                                label={u.affiliateLevelLabel}
                              />
                            </div>
                            {u.username && (
                              <p className="text-[11px] font-mono font-semibold text-[#1D4ED8] dark:text-[#3B82F6]">
                                @{u.username}
                              </p>
                            )}
                            <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">{u.email}</p>
                            {(u.phone || u.whatsappNumber) && (
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 text-[11px] font-mono">
                                {u.phone && (
                                  <span className="inline-flex items-center gap-1 text-[#4F5D78] dark:text-[#8F9EBC]" title="Phone number">
                                    <Phone className="h-3 w-3 opacity-70 shrink-0" />
                                    {u.phone}
                                  </span>
                                )}
                                {u.whatsappNumber && (
                                  <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400" title="WhatsApp number">
                                    <MessageCircle className="h-3 w-3 text-blue-500 shrink-0" />
                                    {u.whatsappNumber}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap">{u.role}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            u.status === "ACTIVE"
                              ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                              : u.status === "FROZEN"
                              ? "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20"
                              : u.status === "PENDING_PAYMENT"
                              ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20"
                              : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                          }`}
                        >
                          {u.status === "FROZEN" && <Snowflake className="h-3 w-3 animate-pulse" />}
                          {u.status === "PENDING_PAYMENT" && <Clock className="h-3 w-3" />}
                          {u.status === "PENDING_PAYMENT" ? "Awaiting Payment" : u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {u.registrationPayment ? (
                          <div className="flex flex-col gap-1 min-w-[130px]">
                            <div>
                              {u.registrationPayment.status === "APPROVED" ? (
                                <span
                                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20"
                                  title={u.registrationPayment.paidAt ? `Paid on ${formatDateTime(u.registrationPayment.paidAt)}` : undefined}
                                >
                                  <CheckCircle2 className="h-2.5 w-2.5" /> Paid {formatGHS(u.registrationPayment.amount)}
                                </span>
                              ) : u.registrationPayment.status === "PENDING" ? (
                                <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
                                  <Clock className="h-2.5 w-2.5" /> Pending {formatGHS(u.registrationPayment.amount)}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400">
                                  {u.registrationPayment.status}
                                </span>
                              )}
                            </div>
                            {u.registrationPayment.reference && (
                              <div className="flex items-center gap-1 text-[11px] font-mono text-[#4F5D78] dark:text-[#8F9EBC]">
                                <span
                                  className="truncate max-w-[125px]"
                                  title={u.registrationPayment.note || u.registrationPayment.reference}
                                >
                                  {u.registrationPayment.reference}
                                </span>
                                <CopyRefButton text={u.registrationPayment.reference} />
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">Free</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                        <Link
                          href={`/admin/wallets?userId=${u.id}`}
                          className="inline-flex items-center gap-1.5 hover:underline group/w"
                          title="Inspect user wallet balance and activity ledger"
                        >
                          <Wallet className="h-3.5 w-3.5 text-blue-500 opacity-70 group-hover/w:opacity-100 transition-opacity" />
                          <span>{formatGHS(u.balance)}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        {u.signupCodeUsage?.signupCode?.code ? (
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-[#1D4ED8] dark:text-[#3B82F6] bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/10 px-2 py-0.5 rounded-full">
                            <Ticket className="h-3 w-3" /> {u.signupCodeUsage.signupCode.code}
                          </span>
                        ) : (
                          <span className="text-[#4F5D78] dark:text-[#8F9EBC]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        {onViewSales ? (
                          <button
                            type="button"
                            onClick={() => onViewSales(u)}
                            className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:text-[#1E40AF] hover:underline dark:text-[#3B82F6] group/o"
                            title="Click to view sales summary for this user"
                          >
                            <TrendingUp className="h-3 w-3 opacity-60 group-hover/o:opacity-100 transition-opacity" />
                            <span>{u._count.orders}</span>
                          </button>
                        ) : (
                          u._count.orders
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        <div className="font-medium text-[#0B1220] dark:text-[#F1F5FF]">
                          {formatJoinDate(u.createdAt)}
                        </div>
                        <div className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#3B82F6]">
                          {formatTenure(u.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#4F5D78] dark:text-[#8F9EBC] text-xs whitespace-nowrap">
                        {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never"}
                      </td>

                      {/* Sticky Actions Column on Desktop */}
                      <td className="sticky right-0 z-10 bg-white group-hover:bg-[#F4F6FB] dark:bg-[#0E1320] dark:group-hover:bg-[#161D31] px-4 py-3 text-right shadow-[-8px_0_12px_-4px_rgba(0,0,0,0.06)] dark:shadow-[-8px_0_12px_-4px_rgba(0,0,0,0.4)] whitespace-nowrap">
                        <div className="flex justify-end gap-1.5 items-center">
                          {/* EDIT PROFILE BUTTON FIRST AND PROMINENT */}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onEdit(u)}
                            className="h-7 text-xs font-bold text-[#0B1220] bg-white hover:bg-[#EAEEF7] border-[#D8DFEE] dark:bg-[#161D31] dark:text-[#F1F5FF] dark:border-[#242E47] dark:hover:bg-[#242E47]"
                            title="Edit user profile"
                          >
                            <Pencil className="h-3 w-3 mr-1 text-[#1D4ED8] dark:text-[#3B82F6]" /> Edit
                          </Button>

                          {/* USER SALES SUMMARY BUTTON */}
                          {onViewSales && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onViewSales(u)}
                              className="h-7 text-xs font-semibold text-brand-700 border-brand-200 bg-brand-50/50 hover:bg-brand-100 dark:bg-brand-950/30 dark:border-brand-800 dark:text-brand-400"
                              title="View user sales summary"
                            >
                              <TrendingUp className="h-3 w-3 mr-1 text-brand-600 dark:text-brand-400" /> Sales
                            </Button>
                          )}

                          {onManualCredit && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onManualCredit(u)}
                              className="h-7 text-xs text-blue-700 border-blue-200 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400"
                              title="Manual wallet credit"
                            >
                              <PlusCircle className="h-3 w-3 text-blue-600" /> Credit
                            </Button>
                          )}
                          {onManualDebit && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onManualDebit(u)}
                              className="h-7 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 border-rose-200 dark:border-rose-900/40"
                              title="Manual wallet debit"
                            >
                              <MinusCircle className="h-3 w-3 text-rose-600 dark:text-rose-400" /> Debit
                            </Button>
                          )}
                          {onActivate && u.status === "PENDING_PAYMENT" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onActivate(u)}
                              className="h-7 text-xs font-semibold text-blue-700 bg-blue-50 border-blue-300 hover:bg-blue-100 dark:bg-blue-950/30 dark:border-blue-700 dark:text-blue-400 shadow-sm"
                              title="Activate awaiting payment account"
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1 text-blue-600 dark:text-blue-400" />
                              Activate
                            </Button>
                          )}
                          {onToggleFreeze && u.role !== "ADMIN" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onToggleFreeze(u)}
                              className={`h-7 text-xs ${
                                u.status === "FROZEN"
                                  ? "text-amber-600 border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-500/10"
                                  : "text-cyan-600 border-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-500/10"
                              }`}
                              title={u.status === "FROZEN" ? "Unfreeze user account" : "Freeze user account"}
                            >
                              <Snowflake className="h-3 w-3" />
                              {u.status === "FROZEN" ? "Unfreeze" : "Freeze"}
                            </Button>
                          )}
                          {onDelete && u.id !== currentUserId && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onDelete(u)}
                              className="h-7 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300 dark:text-rose-400 dark:border-rose-900/50 dark:hover:bg-rose-950/30"
                              title="Delete user account"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
