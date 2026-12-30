import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { requireActiveStorefront, getMarkupBounds, syncStorefrontProducts, resolveStorefrontWholesalePrices } from "@/lib/storefront";
import { resolveUserWholesalePrice } from "@/lib/orders";
import { PricingEditor } from "./pricing-editor";
import { PromoPricingCard } from "@/components/storefront/promo-pricing-card";
import { Package, Sliders, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function StorefrontProductsPage() {
  const user = await requireUser();
  const storefront = await requireActiveStorefront(user.id);
  await syncStorefrontProducts(storefront.id);
  const [packages, products, bounds] = await Promise.all([
    prisma.dataPackage.findMany({
      where: { active: true },
      orderBy: [{ network: "asc" }, { gbAmount: "asc" }, { sortOrder: "asc" }],
    }),
    prisma.storefrontProduct.findMany({
      where: { storefrontId: storefront.id },
      include: { dataPackage: true },
      orderBy: [{ dataPackage: { network: "asc" } }, { dataPackage: { gbAmount: "asc" } }],
    }),
    getMarkupBounds(),
  ]);

  const costsMap = await resolveStorefrontWholesalePrices(user, packages);

  const packagesWithCost = packages
    .map((p) => ({
      id: p.id,
      network: p.network,
      gbAmount: p.gbAmount,
      name: p.name,
      cost: costsMap.get(p.id) ?? p.retailPriceGHS ?? 0,
    }))
    .sort((a, b) => {
      if (a.network !== b.network) return a.network.localeCompare(b.network);
      return a.gbAmount - b.gbAmount;
    });

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4ED8]/25 dark:border-[#3B82F6]/30 bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] dark:text-[#3B82F6]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6] animate-pulse" />
                Shop Prices
              </span>
              <span className="text-[11px] font-mono text-[#4F5D78] dark:text-[#8F9EBC]">· Fast Profit</span>
            </div>
            <h1 className="text-2xl font-bold text-[#0B1220] dark:text-[#F1F5FF] tracking-tight">
              Data Plans &amp; Prices
            </h1>
            <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC] max-w-2xl leading-relaxed">
              Set your own selling prices for each data plan in your shop. Your profit is added to your wallet after each sale.
            </p>
          </div>
        </div>
      </div>

      <PromoPricingCard packages={packagesWithCost} />

      <PricingEditor
        packages={packagesWithCost}
        products={products.map((p) => ({
          packageId: p.packageId,
          sellingPrice: p.sellingPrice / 100,
          isActive: p.isActive,
        }))}
        disabled={storefront.status !== "ENABLED"}
      />
    </div>
  );
}
