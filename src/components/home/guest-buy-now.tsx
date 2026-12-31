"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserPlus,
  X,
  AlertCircle,
} from "lucide-react";
import { NetworkLogo } from "@/components/store/network-logo";
import { MomoNameLookup } from "@/components/paystack/momo-name-lookup";

export interface PublicBundlePackage {
  id: string;
  network: string;
  name: string;
  gbAmount: number;
  description: string | null;
  price: number;
  available: boolean;
  unavailableReason: string | null;
}

interface GuestBuyNowProps {
  packages: PublicBundlePackage[];
  feePercent?: number;
  whatsappChannelUrl?: string | null;
  networkAvailability: {
    mtn: boolean;
    telecel: boolean;
    airteltigo: boolean;
    airteltigoBigtime: boolean;
  };
}

type NetworkTab = "MTN" | "TELECEL" | "AIRTELTIGO" | "AIRTELTIGO_BIGTIME";

const NETWORK_TABS: Array<{
  key: NetworkTab;
  label: string;
  shortLabel: string;
  dotClass: string;
  activeTabClass: string;
  badgeClass: string;
  accentTextClass: string;
}> = [
  {
    key: "MTN",
    label: "MTN",
    shortLabel: "MTN",
    dotClass: "bg-[#D97706]",
    activeTabClass:
      "bg-[#D97706] text-white border-[#D97706] shadow-xs",
    badgeClass:
      "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] dark:bg-[#F59E0B]/15 dark:text-[#FBBF24] dark:border-[#F59E0B]/30",
    accentTextClass: "text-[#B45309] dark:text-[#FBBF24]",
  },
  {
    key: "TELECEL",
    label: "Telecel",
    shortLabel: "Telecel",
    dotClass: "bg-rose-500",
    activeTabClass:
      "bg-rose-600 text-white border-rose-600 shadow-xs",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    accentTextClass: "text-rose-600 dark:text-rose-400",
  },
  {
    key: "AIRTELTIGO",
    label: "AT iShare",
    shortLabel: "AT iShare",
    dotClass: "bg-[#1D4ED8] dark:bg-[#3B82F6]",
    activeTabClass:
      "bg-[#1D4ED8] dark:bg-[#3B82F6] text-white border-[#1D4ED8] dark:border-[#3B82F6] shadow-xs",
    badgeClass:
      "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA] dark:border-[#3B82F6]/30",
    accentTextClass: "text-[#1D4ED8] dark:text-[#60A5FA]",
  },
  {
    key: "AIRTELTIGO_BIGTIME",
    label: "AT Big Time",
    shortLabel: "Big Time",
    dotClass: "bg-[#00A3E0]",
    activeTabClass:
      "bg-[#0284C7] dark:bg-[#0EA5E9] text-white border-[#0284C7] dark:border-[#0EA5E9] shadow-xs",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
    accentTextClass: "text-sky-700 dark:text-sky-400",
  },
];

function normalizeTab(network: string, name?: string): NetworkTab {
  const upper = `${network} ${name || ""}`.toUpperCase().replace(/[\s-]+/g, "_");
  if (upper.includes("BIGTIME") || upper.includes("BIG_TIME")) return "AIRTELTIGO_BIGTIME";
  if (upper.includes("TELECEL") || upper.includes("VODAFONE")) return "TELECEL";
  if (upper.includes("AIRTEL") || upper.includes("TIGO") || network.toUpperCase() === "AT" || upper.includes("ISHARE")) {
    return "AIRTELTIGO";
  }
  return "MTN";
}

export function GuestBuyNow({ packages, feePercent = 0, whatsappChannelUrl, networkAvailability }: GuestBuyNowProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [selectedNetwork, setSelectedNetwork] = useState<NetworkTab>("MTN");
  const [selectedPkg, setSelectedPkg] = useState<PublicBundlePackage | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Payment return receipt modal state
  const [receiptState, setReceiptState] = useState<{
    open: boolean;
    loading: boolean;
    success: boolean;
    reference: string;
    message?: string;
    order?: {
      id: number;
      phoneNumber: string;
      network: string;
      gbAmount: number;
      amount: number;
      status: string;
    };
  }>({ open: false, loading: false, success: false, reference: "" });

  useEffect(() => {
    const guestPayment = searchParams.get("guest_payment");
    const ref = searchParams.get("reference") || searchParams.get("trxref") || "";
    if (!guestPayment || !ref) return;

    let cancelled = false;
    setReceiptState({
      open: true,
      loading: true,
      success: guestPayment === "success",
      reference: ref,
    });

    fetch(`/api/public/guest-checkout/verify?reference=${encodeURIComponent(ref)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && data.success && Array.isArray(data.orders) && data.orders.length > 0) {
          setReceiptState({
            open: true,
            loading: false,
            success: true,
            reference: ref,
            order: data.orders[0],
          });
        } else {
          setReceiptState({
            open: true,
            loading: false,
            success: false,
            reference: ref,
            message: data.error || "Payment could not be confirmed yet.",
          });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setReceiptState({
          open: true,
          loading: false,
          success: false,
          reference: ref,
          message: "Could not check your payment status. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const packagesByNetwork = useMemo(() => {
    const grouped: Record<NetworkTab, PublicBundlePackage[]> = {
      MTN: [],
      TELECEL: [],
      AIRTELTIGO: [],
      AIRTELTIGO_BIGTIME: [],
    };
    for (const pkg of packages) {
      grouped[normalizeTab(pkg.network, pkg.name)].push(pkg);
    }
    return grouped;
  }, [packages]);

  const visiblePackages = packagesByNetwork[selectedNetwork];
  const activeTabMeta =
    NETWORK_TABS.find((t) => t.key === selectedNetwork) ?? NETWORK_TABS[0];

  const isSelectedNetworkOnline =
    selectedNetwork === "MTN"
      ? networkAvailability.mtn
      : selectedNetwork === "TELECEL"
      ? networkAvailability.telecel
      : selectedNetwork === "AIRTELTIGO_BIGTIME"
      ? networkAvailability.airteltigoBigtime
      : networkAvailability.airteltigo;

  function openCheckoutModal(pkg: PublicBundlePackage) {
    setSelectedPkg(pkg);
    setErrorMsg(null);
  }

  function closeCheckoutModal() {
    if (submitting) return;
    setSelectedPkg(null);
    setErrorMsg(null);
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPkg || submitting) return;

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/guest-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedPkg.id,
          phoneNumber: phoneNumber.trim(),
          email: email.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Could not start payment. Please check your number and try again.");
        setSubmitting(false);
        return;
      }
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
        return;
      }
      setErrorMsg("Payment link was not returned. Please try again.");
      setSubmitting(false);
    } catch {
      setErrorMsg("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <section
      id="buy-now"
      className="border-t border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] px-4 sm:px-6 py-14 sm:py-16 scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] px-3 py-1 text-xs font-bold text-[#FF4F17] dark:text-[#FF6B3D] mb-3">
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Buy Without Signing In</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
              Buy Data Now
            </h2>
            <p className="mt-1 text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
              Pick a network, choose a plan, and pay with MoMo. No account needed.
            </p>
          </div>

          {/* Network Tabs — crisp 4-tab selector (2x2 mobile, 4-col desktop) matching admin toggles */}
          <div
            role="tablist"
            aria-label="Choose mobile network"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full sm:w-auto rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] p-1.5"
          >
            {NETWORK_TABS.map((tab) => {
              const active = selectedNetwork === tab.key;
              const count = packagesByNetwork[tab.key].length;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedNetwork(tab.key)}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2 sm:px-4 py-2 sm:py-2.5 text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? tab.activeTabClass
                      : "border-transparent text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31]"
                  }`}
                >
                  <NetworkLogo
                    network={tab.key}
                    className="h-7 w-7 sm:h-6 sm:w-6 rounded-md border border-black/10 dark:border-white/10 shrink-0 shadow-xs"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5 leading-none">
                    <span className="truncate">{tab.label}</span>
                    <span
                      className={`text-[10px] font-mono tabular-nums ${
                        active ? "opacity-90" : "text-[#4F5D78]/80 dark:text-[#8F9EBC]/70"
                      }`}
                    >
                      ({count})
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Network Offline Notice */}
        {!isSelectedNetworkOnline && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-[#FF4F17]/30 dark:border-[#FF6B3D]/30 bg-[#FF4F17]/10 dark:bg-[#FF6B3D]/10 px-4 py-3 text-xs sm:text-sm font-medium text-[#E03E0B] dark:text-[#FF8559]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {activeTabMeta.label} orders are paused right now. You can still check other networks.
            </span>
          </div>
        )}

        {/* Data Bundle Grid */}
        {visiblePackages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] p-10 text-center">
            <p className="font-display text-base font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              No {activeTabMeta.label} plans available right now
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
              Try selecting another network tab above or check back shortly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {visiblePackages.map((pkg) => {
              const disabled = !pkg.available;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => openCheckoutModal(pkg)}
                  className={`group text-left rounded-xl border p-4 sm:p-5 transition-all flex flex-col justify-between ${
                    disabled
                      ? "border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] opacity-60 cursor-not-allowed"
                      : "border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] hover:border-[#1D4ED8] dark:hover:border-[#3B82F6] hover:bg-[#FFFFFF] dark:hover:bg-[#161D31] cursor-pointer active:scale-[0.99]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <NetworkLogo
                        network={pkg.network.toUpperCase().includes("BIGTIME") ? "AIRTELTIGO_BIGTIME" : activeTabMeta.key}
                        className="h-9 w-9 rounded-lg border border-black/10 dark:border-white/10 shrink-0 shadow-xs"
                      />
                      <span className="text-[11px] font-medium text-[#4F5D78] dark:text-[#8F9EBC] shrink-0 whitespace-nowrap">
                        No Expiry
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
                        {pkg.gbAmount}
                      </span>
                      <span className={`text-sm font-bold ${activeTabMeta.accentTextClass}`}>
                        GB
                      </span>
                    </div>

                    <p className="mt-1 text-xs font-medium text-[#4F5D78] dark:text-[#8F9EBC] line-clamp-1">
                      {pkg.name}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#D8DFEE] dark:border-[#242E47] flex items-center justify-between gap-2">
                    <div>
                      <span className="block text-[10px] font-medium text-[#4F5D78] dark:text-[#8F9EBC]">
                        Price
                      </span>
                      <span className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#0B1220] dark:text-[#F1F5FF] whitespace-nowrap">
                        GHS {pkg.price.toFixed(2)}
                      </span>
                    </div>

                    <span className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#1D4ED8] group-hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:group-hover:bg-[#60A5FA] px-3 text-xs font-semibold text-white transition-colors">
                      {disabled ? "Paused" : "Buy"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Register Underneath CTA */}
        <div className="mt-10 rounded-xl border border-[#1E2A44] bg-[#0B1220] bg-grid-pattern p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 text-[#F1F5FF]">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF8559]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Save more on every bundle</span>
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#F1F5FF]">
              Want lower prices or your own data shop?
            </h3>
            <p className="text-xs sm:text-sm text-[#8F9EBC] max-w-xl">
              Open a free DataPlazaGH account or sign up for an Agent account to get cheaper reseller prices, bulk sending, and your own storefront link.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/register"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-5 text-xs sm:text-sm font-semibold text-white transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              <span>Open Free Account</span>
            </Link>
            <Link
              href="/agent/register"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#1E2A44] bg-[#161D31] hover:bg-[#1E2A44] px-5 text-xs sm:text-sm font-semibold text-[#F1F5FF] transition-colors"
            >
              <span>Agent Account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Guest Checkout Pop-up Modal */}
      {selectedPkg && (() => {
        const basePrice = selectedPkg.price;
        const calcFee =
          feePercent > 0 ? Math.round(basePrice * (feePercent / 100) * 100) / 100 : 0;
        const totalToPay = Math.round((basePrice + calcFee) * 100) / 100;
        return (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-checkout-title"
          onClick={closeCheckoutModal}
        >
          <div
            className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-5 sm:p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${activeTabMeta.badgeClass}`}
                >
                  {activeTabMeta.label} · {selectedPkg.gbAmount}GB
                </span>
                <h3
                  id="guest-checkout-title"
                  className="mt-2 font-display text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]"
                >
                  Buy {selectedPkg.gbAmount}GB Data
                </h3>
                <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                  Enter your phone number first, check the total below, and pay.
                </p>
              </div>
              <button
                type="button"
                onClick={closeCheckoutModal}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#4F5D78] hover:bg-[#EAEEF7] dark:text-[#8F9EBC] dark:hover:bg-[#161D31] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCheckout} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="guest-phone"
                  className="block text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] mb-1.5"
                >
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC]" />
                  <input
                    id="guest-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    minLength={10}
                    pattern="[0-9]{10}"
                    required
                    autoFocus
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="e.g. 0241234567"
                    className="h-11 w-full rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] pl-10 pr-3.5 text-sm font-mono text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#6B7A96] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#3B82F6]"
                  />
                </div>
                <div className="mt-1.5">
                  <MomoNameLookup phone={phoneNumber} network={selectedPkg.network} />
                </div>
              </div>

              <div>
                <label
                  htmlFor="guest-email"
                  className="block text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] mb-1.5"
                >
                  Email <span className="font-normal text-[#4F5D78] dark:text-[#8F9EBC]">(Optional — for receipt)</span>
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC]" />
                  <input
                    id="guest-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] pl-10 pr-3.5 text-sm text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#6B7A96] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#3B82F6]"
                  />
                </div>
              </div>

              {/* Paystack Fee & Total Calculation Below Inputs */}
              <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
                  <span>{selectedPkg.name} ({selectedPkg.gbAmount}GB)</span>
                  <span className="font-mono tabular-nums font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                    GHS {basePrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#4F5D78] dark:text-[#8F9EBC]">
                  <span>Paystack Fee ({feePercent > 0 ? `${feePercent}%` : "0%"})</span>
                  <span className="font-mono tabular-nums font-medium text-[#0B1220] dark:text-[#F1F5FF]">
                    GHS {calcFee.toFixed(2)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#D8DFEE] dark:border-[#242E47] flex items-center justify-between">
                  <span className="font-semibold text-[#0B1220] dark:text-[#F1F5FF]">Total to Pay</span>
                  <span className="font-mono tabular-nums text-base font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                    GHS {totalToPay.toFixed(2)}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Starting Payment...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Pay GHS {totalToPay.toFixed(2)} &amp; Get Data</span>
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
                Safe MoMo &amp; card payment. Want cheaper rates?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                >
                  Open an account
                </Link>
              </p>
            </form>
          </div>
        </div>
        );
      })()}

      {/* Payment Return Receipt Modal */}
      {receiptState.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-6 shadow-xl text-center">
            {receiptState.loading ? (
              <div className="py-8 space-y-3">
                <Loader2 className="h-8 w-8 animate-spin text-[#1D4ED8] dark:text-[#3B82F6] mx-auto" />
                <p className="font-display text-base font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                  Checking your payment...
                </p>
              </div>
            ) : receiptState.success && receiptState.order ? (
              <div className="space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#60A5FA]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                    Order Received!
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
                    Your data bundle is on its way to{" "}
                    <span className="font-mono font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                      {receiptState.order.phoneNumber}
                    </span>
                    .
                  </p>
                </div>
                <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] p-4 text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#4F5D78] dark:text-[#8F9EBC]">Network</span>
                    <span className="font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                      {receiptState.order.network}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4F5D78] dark:text-[#8F9EBC]">Data Plan</span>
                    <span className="font-mono font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                      {receiptState.order.gbAmount}GB
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4F5D78] dark:text-[#8F9EBC]">Amount Paid</span>
                    <span className="font-mono tabular-nums font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                      GHS {Number(receiptState.order.amount).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4F5D78] dark:text-[#8F9EBC]">Reference</span>
                    <span className="font-mono text-[11px] text-[#0B1220] dark:text-[#F1F5FF]">
                      {receiptState.reference}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReceiptState({ open: false, loading: false, success: false, reference: "" });
                    router.replace("/");
                  }}
                  className="w-full h-10 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                    Payment Not Completed
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
                    {receiptState.message || "Your payment was cancelled or not completed."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReceiptState({ open: false, loading: false, success: false, reference: "" });
                    router.replace("/");
                  }}
                  className="w-full h-10 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] text-sm font-semibold text-[#0B1220] dark:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Floating WhatsApp Channel Bubble */}
      {whatsappChannelUrl && (
        <a
          href={whatsappChannelUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join our WhatsApp Channel"
          title="Join our WhatsApp Channel"
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white px-3.5 py-2.5 text-xs font-bold shadow-lg shadow-[#25D366]/30 transition-all hover:scale-105 active:scale-95"
        >
          <MessageCircle className="h-4 w-4 shrink-0 fill-white/20" />
          <span className="hidden sm:inline">WhatsApp Channel</span>
          <span className="sm:hidden">Channel</span>
        </a>
      )}
    </section>
  );
}
