import { requireUser } from "@/lib/auth";
import { requireActiveStorefront, fromPesewas } from "@/lib/storefront";
import { getAfaSettings } from "@/lib/afa";
import { StorefrontSettingsForm } from "./settings-form";
import { StoreStatusToggle } from "@/components/storefront/store-status-toggle";
import { cleanDomain } from "@/lib/storefront-utils";
import { Settings, ShieldCheck } from "lucide-react";

export default async function StorefrontSettingsPage() {
  const user = await requireUser();
  const [storefront, afaSettings] = await Promise.all([
    requireActiveStorefront(user.id),
    getAfaSettings(),
  ]);
  const storefrontDomain = cleanDomain(process.env.NEXT_PUBLIC_STOREFRONT_DOMAIN, "localhost:3000");

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4ED8]/25 dark:border-[#3B82F6]/30 bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] dark:text-[#3B82F6]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6] animate-pulse" />
                Shop Info &amp; Payouts
              </span>
              <span className="text-[11px] font-mono text-[#4F5D78] dark:text-[#8F9EBC]">· MoMo Payouts</span>
            </div>
            <h1 className="text-2xl font-bold text-[#0B1220] dark:text-[#F1F5FF] tracking-tight">
              Shop Settings
            </h1>
            <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC] max-w-2xl leading-relaxed">
              Set your shop link, support contact details, and Mobile Money payout number.
            </p>
          </div>
        </div>
      </div>

      <StoreStatusToggle
        initialActive={storefront.isActive}
        storeStatus={storefront.status}
        variant="card"
      />

      <StorefrontSettingsForm
        storefrontDomain={storefrontDomain}
        initial={{
          slug: storefront.slug,
          name: storefront.name,
          description: storefront.description ?? "",
          whatsapp: storefront.whatsapp ?? "",
          phone: storefront.phone ?? "",
          whatsappGroupLink: storefront.whatsappGroupLink ?? "",
          location: storefront.location ?? "",
          contactText: storefront.contactText ?? "",
          whatsappLabel: storefront.whatsappLabel ?? "",
          notice: storefront.notice ?? "",
          reviewsEnabled: storefront.reviewsEnabled ?? true,
          logoUrl: storefront.logoUrl ?? "",
          afaEnabled: storefront.afaEnabled ?? false,
          afaPriceGHS: storefront.afaPricePesewas
            ? String(fromPesewas(storefront.afaPricePesewas).toFixed(2))
            : String(afaSettings.feeGHS.toFixed(2)),
          payoutNetwork: storefront.payoutNetwork ?? "MTN",
          payoutNumber: storefront.payoutNumber ?? "",
          payoutAccountName: storefront.payoutAccountName ?? "",
        }}
        afaBaseFeeGHS={afaSettings.feeGHS}
        globalAfaEnabled={afaSettings.enabled}
      />
    </div>
  );
}
