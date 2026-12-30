import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fromPesewas, syncStorefrontProducts } from "@/lib/storefront";
import { getOrderAvailabilityStatus } from "@/lib/orders";
import {
  getNetworkAvailabilityState,
  getNetworkUnavailableReason,
  normalizeNetworkKey,
} from "@/lib/network-availability";
import { getAfaSettings } from "@/lib/afa";
import { NETWORK_ORDER, storeHref } from "@/components/store/brands";
import { buildWhatsAppLink } from "@/lib/storefront-utils";
import { StorefrontPortal } from "@/components/store/storefront-portal";
import { getNetworkValidity } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PublicStorePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ payment?: string; reference?: string; afa?: string }>;
}) {
  const { slug } = await params;
  const { payment, reference, afa } = await searchParams;

  const [
    storefront,
    featureSetting,
    availability,
    afaSettings,
    validitySetting,
    customCategoriesSetting,
    activePackageNetworks,
  ] = await Promise.all([
    prisma.storefront.findUnique({ where: { slug } }),
    prisma.systemSetting.findUnique({ where: { key: "storefront_feature_enabled" } }),
    getOrderAvailabilityStatus(),
    getAfaSettings(),
    prisma.systemSetting.findUnique({ where: { key: "network_validity_labels" } }),
    prisma.systemSetting.findUnique({ where: { key: "custom_package_categories" } }),
    prisma.dataPackage.findMany({
      where: { active: true },
      select: { network: true },
      distinct: ["network"],
    }),
  ]);
  if (!storefront || storefront.status !== "ENABLED") notFound();

  let customCategories: string[] = [];
  if (customCategoriesSetting?.value) {
    try {
      const parsed = JSON.parse(customCategoriesSetting.value);
      if (Array.isArray(parsed)) {
        customCategories = parsed.filter((c): c is string => typeof c === "string" && c.trim().length > 0);
      }
    } catch {
      // ignore invalid JSON
    }
  }

  let validityMap: Record<string, string> = {};
  if (validitySetting?.value) {
    try {
      const parsed = JSON.parse(validitySetting.value);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        validityMap = parsed as Record<string, string>;
      }
    } catch {
      // ignore invalid JSON
    }
  }

  const effectiveWhatsApp = storefront.whatsapp || storefront.phone || null;
  if (!availability.available) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-8 sm:p-10 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-amber-500/10 text-[#D97706] dark:text-[#F59E0B] border border-amber-500/25">
            <Clock className="h-7 w-7" />
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706] dark:bg-[#F59E0B]" />
            {availability.reason === "scheduled_offline" ? "Closed Right Now" : "Orders Paused"}
          </span>
          <h1 className="font-display mt-4 text-2xl font-bold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
            {storefront.name} is Offline
          </h1>
          <p className="mt-2.5 text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
            {availability.message}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={storeHref(slug, "track")}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-5 text-xs font-semibold text-white dark:text-[#070A12] transition-colors"
            >
              <Clock className="h-4 w-4" />
              Track Order
            </Link>
          </div>
        </div>
      </div>
    );
  }
  if (featureSetting?.value === "false") {
    return (
      <div className="mx-auto mt-20 max-w-md p-8 text-center bg-white dark:bg-[#0E1320] rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] shadow-sm">
        <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">Shops Paused</h2>
        <p className="mt-2 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
          Data shops are paused for a short check. Please check back soon.
        </p>
      </div>
    );
  }

  if (!storefront.isActive) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-8 sm:p-12 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-[#D97706] dark:text-[#F59E0B] border border-amber-500/25">
            <Clock className="h-8 w-8" />
          </div>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-500/10 border border-amber-500/25 px-3.5 py-1 text-xs font-bold text-[#D97706] dark:text-[#F59E0B]">
            <span className="h-2 w-2 rounded-full bg-[#D97706] dark:bg-[#F59E0B] animate-pulse" />
            Shop Paused
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0B1220] dark:text-[#F1F5FF] sm:text-3xl">
            {storefront.name} is Paused
          </h1>
          <p className="mt-3 text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
            {storefront.description || "The shop owner paused new orders for now. Please check back soon."}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={storeHref(slug, "track")}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-6 text-sm font-semibold text-white dark:text-[#070A12] transition"
            >
              <Clock className="h-4 w-4" />
              Track Order
            </Link>
            {effectiveWhatsApp && (
              <a
                href={buildWhatsAppLink(effectiveWhatsApp) || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] px-6 text-sm font-semibold text-[#0B1220] dark:text-[#F1F5FF] transition hover:bg-[#EAEEF7] dark:hover:bg-[#161D31]"
              >
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  await syncStorefrontProducts(storefront.id);

  const [products, { networks: networkMap, reasons: networkReasons }] = await Promise.all([
    prisma.storefrontProduct.findMany({
      where: { storefrontId: storefront.id, isActive: true, dataPackage: { active: true } },
      include: { dataPackage: true },
    }),
    getNetworkAvailabilityState(),
  ]);

  const seenNetworks = new Set<string>(NETWORK_ORDER);
  const extraNetworks = Array.from(
    new Set(products.map((p) => p.dataPackage.network).filter((n) => !seenNetworks.has(n)))
  );
  const orderedNetworks: string[] = [...NETWORK_ORDER, ...extraNetworks];

  const groups = orderedNetworks
    .map((network) => {
      const items = products.filter((p) => p.dataPackage.network === network);
      if (items.length === 0) return null;
      return {
        network,
        count: items.length,
        min: Math.min(...items.map((p) => fromPesewas(p.sellingPrice))),
      };
    })
    .filter((g): g is NonNullable<typeof g> => g !== null);

  return (
    <div>
      {/* Payment Feedback Banner */}
      {payment && (
        <div className="mx-auto max-w-xl px-4 pt-3">
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-bold border ${
              payment === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {payment === "success"
              ? `✓ Payment received! Your data is on its way to your number.${reference ? ` (Ref: ${reference})` : ""}`
              : "Payment did not go through. If MoMo charged you, message us on WhatsApp with your code."}
          </div>
        </div>
      )}

      {/* AFA Payment Feedback Banner */}
      {afa && (
        <div className="mx-auto max-w-xl px-4 pt-3">
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-bold border ${
              afa === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {afa === "success"
              ? `✓ Payment received! Your AFA sign up is being processed.${reference ? ` (Ref: ${reference})` : ""}`
              : "Payment did not go through. Please message us on WhatsApp with your code."}
          </div>
        </div>
      )}

      {/* ── IMMERSIVE STOREFRONT PORTAL (MATCHING SCREENSHOT) ────────────────── */}
      <StorefrontPortal
        storefront={{
          id: storefront.id,
          name: storefront.name,
          slug: storefront.slug,
          description: storefront.description,
          phone: storefront.phone,
          whatsapp: effectiveWhatsApp,
          whatsappGroupLink: storefront.whatsappGroupLink,
          logoUrl: storefront.logoUrl,
          reviewsEnabled: storefront.reviewsEnabled ?? true,
          afaEnabled: afaSettings.enabled && storefront.afaEnabled,
          afaPriceGHS:
            storefront.afaPricePesewas && storefront.afaPricePesewas >= afaSettings.feePesewas
              ? fromPesewas(storefront.afaPricePesewas)
              : afaSettings.feeGHS,
        }}
        products={products.map((p) => {
          const netKey = normalizeNetworkKey(p.dataPackage.network);
          const available = networkMap[netKey] !== false;
          return {
            packageId: p.packageId,
            gbAmount: p.dataPackage.gbAmount,
            name: p.dataPackage.name,
            price: fromPesewas(p.sellingPrice),
            network: p.dataPackage.network,
            validity: getNetworkValidity(p.dataPackage.network, validityMap),
            available,
            unavailableReason: available
              ? null
              : getNetworkUnavailableReason(p.dataPackage.network, networkReasons),
          };
        })}
        availableNetworks={Array.from(
          new Set([
            ...groups.map((g) => g.network),
            "MTN OBOLO",
            ...customCategories,
            ...activePackageNetworks.map((p) => p.network),
          ])
        )}
        networkAvailability={networkMap}
        networkReasons={networkReasons}
      />
    </div>
  );
}
