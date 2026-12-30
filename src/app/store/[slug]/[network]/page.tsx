import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { fromPesewas, syncStorefrontProducts } from "@/lib/storefront";
import { getStorefrontPromoConfig, getEffectiveStorefrontPricePesewas } from "@/lib/storefront-promo";
import { getOrderAvailabilityStatus } from "@/lib/orders";
import {
  getNetworkAvailabilityState,
  getNetworkUnavailableReason,
  normalizeNetworkKey,
} from "@/lib/network-availability";
import { NetworkLogo } from "@/components/store/network-logo";
import { NETWORK_BRANDS, NETWORK_ORDER, ghs, networkBySlug, networkHref, storeHref } from "@/components/store/brands";
import { NetworkBuyForm } from "./buy-form";
import { Zap, ShieldCheck, CheckCircle2, ArrowLeft, Radio, Activity, Signal } from "lucide-react";
import type { NetworkProvider } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NetworkPage({
  params,
}: {
  params: Promise<{ slug: string; network: string }>;
}) {
  const { slug, network: networkSlug } = await params;
  const network = networkBySlug(networkSlug);
  if (!network) notFound();

  const [storefront, featureSetting, availability] = await Promise.all([
    prisma.storefront.findUnique({ where: { slug } }),
    prisma.systemSetting.findUnique({ where: { key: "storefront_feature_enabled" } }),
    getOrderAvailabilityStatus(),
  ]);
  if (!storefront || storefront.status !== "ENABLED") notFound();
  if (!availability.available) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
            {availability.reason === "scheduled_offline" ? "Closed for the Night" : "Orders Paused"}
          </h2>
          <p className="mt-2 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
            {availability.message}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href={storeHref(slug)}
              className="inline-flex h-10 items-center rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-5 text-xs font-semibold text-white dark:text-[#070A12] transition-colors"
            >
              Back to shop
            </Link>
            <Link
              href={storeHref(slug, "track")}
              className="inline-flex h-10 items-center rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] px-5 text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] transition-colors hover:bg-[#D8DFEE]/70 dark:hover:bg-[#242E47]"
            >
              Track order
            </Link>
          </div>
        </div>
      </div>
    );
  }
  if (featureSetting?.value === "false") {
    return (
      <div className="mx-auto mt-20 max-w-md p-8 text-center bg-white dark:bg-[#0E1320] rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] shadow-xs">
        <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">Shops Paused</h2>
        <p className="mt-2 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
          Shop orders are paused right now for maintenance. Please check back soon.
        </p>
      </div>
    );
  }

  if (!storefront.isActive) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-8 shadow-xs">
          <h2 className="text-2xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">Shop Paused</h2>
          <p className="mt-2 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
            {storefront.name} is not taking new orders right now.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href={storeHref(slug)}
              className="inline-flex h-10 items-center rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-5 text-xs font-semibold text-white dark:text-[#070A12] transition-colors"
            >
              Back to shop
            </Link>
            <Link
              href={storeHref(slug, "track")}
              className="inline-flex h-10 items-center rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] px-5 text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] transition-colors hover:bg-[#D8DFEE]/70 dark:hover:bg-[#242E47]"
            >
              Track order
            </Link>
          </div>
        </div>
      </div>
    );
  }

  await syncStorefrontProducts(storefront.id);

  const [allActiveProducts, { networks: networkMap, reasons: networkReasons }] = await Promise.all([
    prisma.storefrontProduct.findMany({
      where: { storefrontId: storefront.id, isActive: true, dataPackage: { active: true } },
      include: { dataPackage: true },
    }),
    getNetworkAvailabilityState(),
  ]);

  const availableNetworks = NETWORK_ORDER.filter((n) =>
    allActiveProducts.some((p) => p.dataPackage.network === n)
  );

  const products = allActiveProducts.filter((p) => p.dataPackage.network === network);
  if (products.length === 0) notFound();

  const isNetworkAvailable = networkMap[normalizeNetworkKey(network)] !== false;
  const networkUnavailableReason = isNetworkAvailable
    ? null
    : getNetworkUnavailableReason(network, networkReasons);

  products.sort(
    (a, b) => a.dataPackage.gbAmount - b.dataPackage.gbAmount || a.sellingPrice - b.sellingPrice
  );
  const promoConfig = await getStorefrontPromoConfig(storefront.id);
  const prices = products.map((p) =>
    fromPesewas(getEffectiveStorefrontPricePesewas(p.sellingPrice, p.packageId, promoConfig))
  );
  const brand = NETWORK_BRANDS[network];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      {/* Navigation Breadcrumb & Carrier Quick Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4 text-xs">
        <nav className="flex items-center gap-2 text-[#4F5D78] dark:text-[#8F9EBC] font-mono">
          <Link
            href={storeHref(slug)}
            className="flex items-center gap-1.5 font-semibold hover:text-[#1D4ED8] dark:hover:text-[#3B82F6] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
            <span>{storefront.name}</span>
          </Link>
          <span>/</span>
          <span className="font-bold text-[#0B1220] dark:text-[#F1F5FF]">{brand.label} Data</span>
        </nav>

        {/* Carrier Quick Switcher Tabs */}
        {availableNetworks.length > 1 && (
          <div className="flex items-center gap-1 bg-white dark:bg-[#0E1320] p-1 rounded-xl border border-[#D8DFEE] dark:border-[#242E47]">
            {availableNetworks.map((net) => {
              const b = NETWORK_BRANDS[net];
              const isCurrent = net === network;
              return (
                <Link
                  key={net}
                  href={networkHref(slug, net)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    isCurrent
                      ? "bg-[#1D4ED8] text-white dark:bg-[#3B82F6] dark:text-[#070A12]"
                      : "text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31]"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${b.tile}`} />
                  <span>{b.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Carrier Showcase Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className={`h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-2xl flex items-center justify-center p-3 border border-[#D8DFEE] dark:border-[#242E47] ${brand.tile}`}>
              <NetworkLogo network={network} className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                {isNetworkAvailable ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 px-3 py-0.5 text-[10px] font-semibold text-[#1D4ED8] dark:text-[#3B82F6] border border-[#1D4ED8]/25 dark:border-[#3B82F6]/30 font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6] animate-pulse" />
                    Online
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 dark:bg-rose-950/30 px-3 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50 font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    Offline
                  </span>
                )}
                <span className="text-xs font-mono text-[#4F5D78] dark:text-[#8F9EBC]">
                  {products.length} {isNetworkAvailable ? "plans ready" : "plans paused"}
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
                {brand.label} Data Plans
              </h1>
              <p className="mt-1 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                Non-expiry data sent straight to your SIM. Pay with Mobile Money.
              </p>
            </div>
          </div>

          {/* Pricing Highlight Pill */}
          <div className="sm:text-right shrink-0 bg-[#F4F6FB] dark:bg-[#070A12] p-4 rounded-2xl border border-[#D8DFEE] dark:border-[#242E47]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#4F5D78] dark:text-[#8F9EBC] block font-mono">
              Price Range
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#0B1220] dark:text-[#F1F5FF]">
              {ghs(Math.min(...prices))} <span className="text-sm font-normal text-[#4F5D78] dark:text-[#8F9EBC]">–</span> {ghs(Math.max(...prices))}
            </div>
            <span className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#3B82F6] flex items-center gap-1 sm:justify-end mt-0.5">
              <Zap className="h-3 w-3" /> Fast Delivery
            </span>
          </div>
        </div>
      </div>

      {/* Main Packages & Buy Form */}
      <div className="mt-6">
        <NetworkBuyForm
          slug={slug}
          network={network}
          storeName={storefront.name}
          networkAvailable={isNetworkAvailable}
          networkUnavailableReason={networkUnavailableReason}
          products={products.map((p) => ({
            packageId: p.packageId,
            gbAmount: p.dataPackage.gbAmount,
            name: p.dataPackage.name,
            price: fromPesewas(
              getEffectiveStorefrontPricePesewas(p.sellingPrice, p.packageId, promoConfig)
            ),
            available: isNetworkAvailable,
            unavailableReason: networkUnavailableReason,
          }))}
        />
      </div>
    </div>
  );
}
