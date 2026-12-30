import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { AuthThemeToggle } from "@/components/auth/auth-theme-toggle";
import { ShieldCheck, CheckCircle2, Zap, Store, Wallet, Activity } from "lucide-react";

const NETWORK_STATUS = [
  {
    name: "MTN Ghana",
    note: "Non-expiry data",
    status: "Online",
    dotClass: "bg-[#F59E0B]",
  },
  {
    name: "Telecel",
    note: "Fast bundles",
    status: "Online",
    dotClass: "bg-[#F43F5E]",
  },
  {
    name: "AirtelTigo (AT)",
    note: "iShare & Big Time",
    status: "Online",
    dotClass: "bg-[#3B82F6]",
  },
];

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F4F6FB] dark:bg-[#070A12] text-[#0B1220] dark:text-[#F1F5FF] flex flex-col selection:bg-[#1D4ED8] selection:text-white">
      <div className="flex-1 grid lg:grid-cols-2">
        {/* LEFT Panel: Dark Midnight Ink Brand & Live Network Status Showcase */}
        <div className="relative hidden lg:flex flex-col justify-between border-r border-[#1E2A44] bg-[#0B1220] text-[#F1F5FF] p-10 xl:p-14 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 86% 14%, rgba(29, 78, 216, 0.28), transparent 44%), radial-gradient(circle at 14% 88%, rgba(255, 79, 23, 0.16), transparent 44%)",
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <BrandLogo size="md" href="/" variant="dark" showTagline={true} />
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2A44] bg-[#0E1320]/90 px-3 py-1 text-[11px] font-semibold text-[#F1F5FF]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#60A5FA]" />
              Paystack Verified
            </span>
          </div>

          {/* Center Content */}
          <div className="relative z-10 my-auto max-w-lg space-y-7 py-8">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-lg border border-[#FF4F17]/30 bg-[#FF4F17]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider font-mono text-[#FF8559]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B3D]" />
                DataPlazaGH Ghana
              </span>
              <h1 className="font-display text-3xl xl:text-4xl font-extrabold tracking-tight text-[#F1F5FF] leading-[1.1]">
                Mobile data &amp; reseller hub built for speed.
              </h1>
              <p className="text-sm text-[#8F9EBC] leading-relaxed">
                Order affordable MTN, Telecel, and AirtelTigo bundles, send bulk lists, or run your own branded storefront from one clean dashboard.
              </p>
            </div>

            {/* Live Network Status Card */}
            <div className="rounded-xl border border-[#1E2A44] bg-[#0E1320]/90 p-5">
              <div className="flex items-center justify-between border-b border-[#1E2A44] pb-3.5">
                <span className="inline-flex items-center gap-2 font-display text-xs font-bold text-[#F1F5FF]">
                  <Activity className="h-3.5 w-3.5 text-[#60A5FA]" />
                  Network Status
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider font-mono text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  All Online
                </span>
              </div>

              <div className="divide-y divide-[#1E2A44]">
                {NETWORK_STATUS.map((net) => (
                  <div
                    key={net.name}
                    className="flex items-center justify-between py-3 first:pt-3.5 last:pb-0.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2 w-2 rounded-full ${net.dotClass}`} />
                      <span className="text-xs font-semibold text-[#F1F5FF]">
                        {net.name}
                      </span>
                      <span className="text-[11px] text-[#8F9EBC]">
                        · {net.note}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-emerald-300">
                      {net.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact Highlights */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#1E2A44] bg-[#0E1320]/75 p-3.5 space-y-1.5">
                <Zap className="h-4 w-4 text-[#FF6B3D]" />
                <p className="text-xs font-bold text-[#F1F5FF]">Fast Delivery</p>
                <p className="text-[11px] text-[#8F9EBC]">Arrives in minutes.</p>
              </div>
              <div className="rounded-xl border border-[#1E2A44] bg-[#0E1320]/75 p-3.5 space-y-1.5">
                <Wallet className="h-4 w-4 text-[#60A5FA]" />
                <p className="text-xs font-bold text-[#F1F5FF]">Easy MoMo</p>
                <p className="text-[11px] text-[#8F9EBC]">Top up anytime.</p>
              </div>
              <div className="rounded-xl border border-[#1E2A44] bg-[#0E1320]/75 p-3.5 space-y-1.5">
                <Store className="h-4 w-4 text-[#FF6B3D]" />
                <p className="text-xs font-bold text-[#F1F5FF]">My Shop</p>
                <p className="text-[11px] text-[#8F9EBC]">Sell and earn.</p>
              </div>
            </div>
          </div>

          {/* Bottom Note */}
          <div className="relative z-10 flex items-center justify-between text-xs text-[#8F9EBC]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#60A5FA]" />
              DataPlazaGH Ghana
            </span>
            <span className="font-mono tabular-nums">GHS · Mobile Money</span>
          </div>
        </div>

        {/* RIGHT Panel: Clean Form Card on Canvas */}
        <div className="flex flex-col justify-between p-5 sm:p-8 lg:p-12">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2">
            <div className="lg:hidden">
              <BrandLogo size="sm" href="/" showTagline={false} />
            </div>
            <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
              <Link href="/" className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors">
                ← Back to DataPlazaGH
              </Link>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <AuthThemeToggle />
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] px-3 py-1 text-[11px] font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Online
              </span>
            </div>
          </div>

          {/* Centered Form Card */}
          <div className="my-auto mx-auto w-full max-w-[430px] py-8">
            <div className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-6 sm:p-8 shadow-xs">
              <div className="mb-6">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0B1220] dark:text-[#F1F5FF]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1 text-xs sm:text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}
            </div>
          </div>

          {/* Footer Bar */}
          <footer className="pt-4 border-t border-[#D8DFEE] dark:border-[#242E47] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">
            <span className="font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              DataPlazaGH
            </span>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/about"
                className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors"
              >
                About Us
              </Link>
              <Link
                href="/faq"
                className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors"
              >
                FAQs
              </Link>
              <Link
                href="/reviews"
                className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors"
              >
                Reviews
              </Link>
              <Link
                href="/terms"
                className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors"
              >
                Terms
              </Link>
              <Link
                href="/refund-policy"
                className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors"
              >
                Refund Policy
              </Link>
              <Link
                href="/privacy"
                className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors"
              >
                Privacy
              </Link>
              <Link
                href="/store"
                className="hover:text-[#0B1220] dark:hover:text-[#F1F5FF] transition-colors"
              >
                Shops
              </Link>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
                Paystack Secured
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export function AuthFooterLink({
  href,
  prompt,
  cta,
}: {
  href: string;
  prompt: string;
  cta: string;
}) {
  return (
    <p className="mt-6 border-t border-[#D8DFEE] dark:border-[#242E47] pt-4 text-center text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
      {prompt}{" "}
      <Link
        href={href}
        className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF] dark:text-[#60A5FA] dark:hover:text-[#93C5FD] underline-offset-4 hover:underline transition-colors"
      >
        {cta}
      </Link>
    </p>
  );
}
