import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getNetworkAvailabilityState, normalizeNetworkKey } from "@/lib/network-availability";
import { getPaymentGatewayConfig } from "@/lib/payment-gateway";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/app-nav";
import { GuestBuyNow, type PublicBundlePackage } from "@/components/home/guest-buy-now";
import { GuestTrackOrder } from "@/components/home/guest-track-order";
import { InstallAppButton, InstallAppBanner } from "@/components/pwa/install-app-prompt";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Wallet,
  Zap,
} from "lucide-react";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    step: "01",
    title: "Pick a plan",
    description: "Choose MTN, Telecel, or AirtelTigo data at everyday prices.",
    icon: Smartphone,
  },
  {
    step: "02",
    title: "Pay easily",
    description: "Enter your phone number and pay right away with MoMo or card.",
    icon: Wallet,
  },
  {
    step: "03",
    title: "Get data fast",
    description: "Your data bundle is delivered straight to the phone number.",
    icon: Zap,
  },
];

export default async function HomePage() {
  const session = await getSession();
  if (session) {
    redirect("/home");
  }

  const [rawPackages, { networks: netAvailability, reasons: netReasons }, paymentCfg, waSettings] =
    await Promise.all([
      prisma.dataPackage.findMany({
        where: { active: true, retailPriceGHS: { gt: 0 } },
        orderBy: [{ network: "asc" }, { gbAmount: "asc" }, { sortOrder: "asc" }],
        select: {
          id: true,
          network: true,
          name: true,
          gbAmount: true,
          description: true,
          retailPriceGHS: true,
        },
      }),
      getNetworkAvailabilityState(),
      getPaymentGatewayConfig(),
      prisma.systemSetting.findMany({
        where: {
          key: {
            in: ["support_whatsapp_channel_enabled", "support_whatsapp_channel_url"],
          },
        },
        select: { key: true, value: true },
      }),
    ]);

  const waMap = new Map(waSettings.map((s) => [s.key, (s.value || "").trim()]));
  const whatsappChannelUrl =
    waMap.get("support_whatsapp_channel_enabled") !== "false" &&
    waMap.get("support_whatsapp_channel_url")
      ? waMap.get("support_whatsapp_channel_url")!
      : null;

  const publicPackages: PublicBundlePackage[] = rawPackages.map((p) => {
    const key = normalizeNetworkKey(p.network);
    const available = netAvailability[key] !== false;
    return {
      id: p.id,
      network: p.network,
      name: p.name,
      gbAmount: p.gbAmount,
      description: p.description,
      price: Number(p.retailPriceGHS ?? 0),
      available,
      unavailableReason: available ? null : (netReasons[key] ?? null),
    };
  });

  const networkRows = [
    {
      key: "MTN",
      label: "MTN Ghana",
      note: "Non-expiry data bundles",
      online: netAvailability.MTN !== false,
      reason: netReasons.MTN ?? null,
      count: publicPackages.filter((p) => normalizeNetworkKey(p.network) === "MTN").length,
      dotClass: "bg-[#F59E0B]",
    },
    {
      key: "TELECEL",
      label: "Telecel",
      note: "Fast broadband & mobile data",
      online: netAvailability.TELECEL !== false,
      reason: netReasons.TELECEL ?? null,
      count: publicPackages.filter((p) => normalizeNetworkKey(p.network) === "TELECEL").length,
      dotClass: "bg-[#F43F5E]",
    },
    {
      key: "AIRTELTIGO",
      label: "AirtelTigo (AT)",
      note: "iShare & Big Time plans",
      online: netAvailability.AIRTELTIGO !== false,
      reason: netReasons.AIRTELTIGO ?? null,
      count: publicPackages.filter((p) => normalizeNetworkKey(p.network) === "AIRTELTIGO").length,
      dotClass: "bg-[#3B82F6]",
    },
  ];

  const allOnline = networkRows.every((n) => n.online);
  const onlineCount = networkRows.filter((n) => n.online).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FB] dark:bg-[#070A12] text-[#0B1220] dark:text-[#F1F5FF] selection:bg-[#1D4ED8] selection:text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB]/90 dark:bg-[#070A12]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16 gap-3">
          <BrandLogo size="md" href="/" showTagline={false} />

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
            <a href="#buy-now" className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors">
              Data Plans
            </a>
            <a href="#track-order" className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors">
              Track Order
            </a>
            <a href="#how-it-works" className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors">
              How It Works
            </a>
            <Link href="/store" className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors">
              Shops
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <InstallAppButton label="Install" className="hidden xs:inline-flex" />
            <Link
              href="/login"
              className="inline-flex items-center rounded-lg px-3 py-2 text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-3.5 sm:px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <span>Open Account</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Asymmetric Split Hero */}
        <section className="px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-20">
          <div className="mx-auto max-w-6xl grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Bold Left-Aligned Headline & CTAs */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="#buy-now"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#FF4F17]/25 dark:border-[#FF6B3D]/35 bg-[#FF4F17]/10 dark:bg-[#FF6B3D]/15 px-3 py-1.5 text-xs font-bold text-[#E03E0B] dark:text-[#FF8559] hover:bg-[#FF4F17]/15 transition-colors"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF4F17] dark:bg-[#FF6B3D]" />
                  <span>Instant Guest Checkout</span>
                  <ArrowRight className="h-3 w-3" />
                </a>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] px-3 py-1.5 text-xs font-medium text-[#4F5D78] dark:text-[#8F9EBC]">
                  <span className="font-mono tabular-nums font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                    GHS
                  </span>
                  <span>· MTN · Telecel · AT</span>
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-tight text-[#0B1220] dark:text-[#F1F5FF] leading-[1.04]">
                Mobile data at{" "}
                <span className="text-[#1D4ED8] dark:text-[#3B82F6]">
                  plaza speed.
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-[#4F5D78] dark:text-[#8F9EBC] leading-relaxed">
                Order MTN, Telecel, and AirtelTigo bundles in seconds with no sign-up required — or open a DataPlazaGH account for reseller pricing, bulk sends, and your own branded storefront.
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <a
                  href="#buy-now"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-6 text-sm font-bold text-white transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Buy Data Now</span>
                </a>
                <a
                  href="#track-order"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] px-5 text-sm font-semibold text-[#0B1220] dark:text-[#F1F5FF] transition-colors"
                >
                  <Search className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                  <span>Track Order</span>
                </a>
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                >
                  <span>Open Account</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Compact Trust Line */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-[#D8DFEE] dark:border-[#242E47] text-xs font-medium text-[#4F5D78] dark:text-[#8F9EBC]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                  Paystack Secured
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#FF4F17] dark:text-[#FF6B3D]" />
                  Transparent Pricing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                  Fast MoMo Delivery
                </span>
              </div>
            </div>

            {/* Right Column: Midnight Ink Live Network Console */}
            <div className="lg:col-span-5">
              <div className="relative rounded-xl border border-[#1E2A44] bg-[#0B1220] text-[#F1F5FF] overflow-hidden shadow-xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-100"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 90% 10%, rgba(29, 78, 216, 0.28), transparent 45%), radial-gradient(circle at 8% 92%, rgba(255, 79, 23, 0.14), transparent 42%)",
                  }}
                />

                <div className="relative z-10 p-5 sm:p-6 space-y-5">
                  {/* Console Header */}
                  <div className="flex items-center justify-between gap-3 border-b border-[#1E2A44] pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8]/20 border border-[#3B82F6]/30 text-[#60A5FA]">
                        <Activity className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-display text-sm font-bold text-[#F1F5FF] leading-tight">
                          Network Console
                        </p>
                        <p className="text-[11px] text-[#8F9EBC] font-mono">
                          LIVE DISPATCH FEED
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold font-mono tabular-nums ${
                        allOnline
                          ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                          : onlineCount > 0
                          ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                          : "border-rose-500/30 bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          allOnline
                            ? "bg-emerald-400"
                            : onlineCount > 0
                            ? "bg-amber-400"
                            : "bg-rose-400"
                        }`}
                      />
                      {onlineCount}/3 Online
                    </span>
                  </div>

                  {/* Live Network Status Rows */}
                  <div className="space-y-2.5">
                    {networkRows.map((net) => (
                      <div
                        key={net.key}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#1E2A44] bg-[#0E1320]/85 px-3.5 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${net.dotClass}`} />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#F1F5FF] truncate">
                              {net.label}
                            </p>
                            <p className="text-[11px] text-[#8F9EBC] truncate">
                              {net.online ? net.note : net.reason || "Temporarily paused"}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0 gap-0.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider font-mono ${
                              net.online
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                                : "bg-[#FF4F17]/15 text-[#FF8559] border border-[#FF4F17]/30"
                            }`}
                          >
                            {net.online ? "Online" : "Paused"}
                          </span>
                          <span className="text-[10px] font-mono tabular-nums text-[#8F9EBC]">
                            {net.count} plans
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Quick Jump Links */}
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#1E2A44]">
                    <a
                      href="#buy-now"
                      className="flex items-center justify-between rounded-lg border border-[#1E2A44] bg-[#161D31]/70 hover:bg-[#1D4ED8]/20 hover:border-[#3B82F6]/40 px-3 py-2.5 text-xs font-semibold text-[#F1F5FF] transition-colors"
                    >
                      <span>Browse Plans</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#60A5FA]" />
                    </a>
                    <a
                      href="#track-order"
                      className="flex items-center justify-between rounded-lg border border-[#1E2A44] bg-[#161D31]/70 hover:bg-[#FF4F17]/15 hover:border-[#FF6B3D]/40 px-3 py-2.5 text-xs font-semibold text-[#F1F5FF] transition-colors"
                    >
                      <span>Track Order</span>
                      <Search className="h-3.5 w-3.5 text-[#FF8559]" />
                    </a>
                  </div>

                  {/* Console Footer */}
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#8F9EBC]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF4F17]" />
                      DATAPLAZA GH
                    </span>
                    <span className="tabular-nums">{publicPackages.length} Active Bundles</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Guest Buy Now Section */}
        <Suspense
          fallback={
            <div className="border-t border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] px-4 py-16 text-center text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
              Loading data plans...
            </div>
          }
        >
          <GuestBuyNow
            packages={publicPackages}
            feePercent={paymentCfg.feePercent}
            whatsappChannelUrl={whatsappChannelUrl}
            networkAvailability={{
              mtn: netAvailability.MTN !== false,
              telecel: netAvailability.TELECEL !== false,
              airteltigo: netAvailability.AIRTELTIGO !== false,
              airteltigoBigtime: netAvailability.AIRTELTIGO_BIGTIME !== false,
            }}
          />
        </Suspense>

        {/* Track Order Section */}
        <GuestTrackOrder />

        {/* Horizontal 3-Step Numbered Rail */}
        <section
          id="how-it-works"
          className="border-t border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] px-4 sm:px-6 py-14 sm:py-20 scroll-mt-16"
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF4F17] dark:text-[#FF6B3D] font-mono">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF4F17] dark:bg-[#FF6B3D]" />
                  Simple Process
                </span>
                <h2 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
                  How it works
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
                Three straightforward steps from choosing a bundle to getting connected on any major Ghana network.
              </p>
            </div>

            {/* Numbered Horizontal Rail */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-5 left-0 right-0 h-px bg-[#D8DFEE] dark:bg-[#242E47]"
              />
              <div className="grid gap-8 md:gap-10 md:grid-cols-3">
                {STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.step} className="relative space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#FF4F17] dark:bg-[#FF6B3D] font-mono text-xs font-bold text-white shadow-xs">
                          {item.step}
                        </span>
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] text-[#1D4ED8] dark:text-[#3B82F6]">
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="font-display text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#4F5D78] dark:text-[#8F9EBC] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trust Strip */}
            <div className="mt-12 grid gap-4 sm:grid-cols-3 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#070A12] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#3B82F6]">
                  <CheckCircle2 className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                    Simple &amp; Clear
                  </p>
                  <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                    See your full price before paying.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#3B82F6]">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                    Safe Payments
                  </p>
                  <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                    Protected MoMo &amp; card checkout.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF4F17]/10 dark:bg-[#FF6B3D]/15 text-[#FF4F17] dark:text-[#FF6B3D]">
                  <Store className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                    Your Own Shop
                  </p>
                  <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                    Sell data and earn on every order.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bold Midnight Ink Footer */}
      <footer className="border-t border-[#1E2A44] bg-[#0B1220] text-[#8F9EBC]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <BrandLogo size="sm" href="/" variant="dark" showTagline={true} />
              <p className="text-xs text-[#8F9EBC] max-w-xs">
                Fast, transparent mobile data bundles and reseller storefronts across Ghana.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-semibold">
              <Link href="/about" className="hover:text-[#F1F5FF] transition-colors">
                About
              </Link>
              <Link href="/faq" className="hover:text-[#F1F5FF] transition-colors">
                Help
              </Link>
              <Link href="/reviews" className="hover:text-[#F1F5FF] transition-colors">
                Reviews
              </Link>
              <Link href="/terms" className="hover:text-[#F1F5FF] transition-colors">
                Terms
              </Link>
              <Link href="/privacy" className="hover:text-[#F1F5FF] transition-colors">
                Privacy
              </Link>
              <Link href="/refund-policy" className="hover:text-[#F1F5FF] transition-colors">
                Refunds
              </Link>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#1E2A44] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8F9EBC]">
            <span>&copy; {new Date().getFullYear()} DataPlazaGH. All rights reserved.</span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <ShieldCheck className="h-3.5 w-3.5 text-[#60A5FA]" />
              Paystack Secured · GHS
            </span>
          </div>
        </div>
      </footer>

      <InstallAppBanner />
    </div>
  );
}
