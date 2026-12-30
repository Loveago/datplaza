"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import {
  FileText,
  ShieldCheck,
  RotateCcw,
  Printer,
  ChevronRight,
  Mail,
  Phone,
  Clock,
  ArrowRight,
  ArrowLeft,
  Store,
  Info,
  HelpCircle,
  Star,
} from "lucide-react";

interface LegalPageShellProps {
  currentSlug: "about" | "faq" | "reviews" | "terms" | "refund-policy" | "privacy";
  title: string;
  badge: string;
  lastUpdated: string;
  description: string;
  supportEmail?: string;
  supportPhone?: string;
  whatsappDigits?: string | null;
  children: React.ReactNode;
}

const LEGAL_TABS = [
  {
    slug: "about" as const,
    href: "/about",
    label: "About Us",
    icon: Info,
  },
  {
    slug: "faq" as const,
    href: "/faq",
    label: "FAQs",
    icon: HelpCircle,
  },
  {
    slug: "reviews" as const,
    href: "/reviews",
    label: "Reviews",
    icon: Star,
  },
  {
    slug: "terms" as const,
    href: "/terms",
    label: "Terms of Service",
    icon: FileText,
  },
  {
    slug: "refund-policy" as const,
    href: "/refund-policy",
    label: "Refund Policy",
    icon: RotateCcw,
  },
  {
    slug: "privacy" as const,
    href: "/privacy",
    label: "Privacy Policy",
    icon: ShieldCheck,
  },
];

function OriginStorefrontHeader() {
  const searchParams = useSearchParams();
  const fromSlug = searchParams?.get("from");
  const storeName = searchParams?.get("name");

  if (!fromSlug) {
    return (
      <Link
        href="/store"
        className="rounded-xl border border-[#D8DFEE] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-[#EAEEF7] dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:hover:bg-[#161D31] transition-colors"
      >
        Browse Shops
      </Link>
    );
  }

  const returnUrl = `/${fromSlug}`;

  return (
    <Link
      href={returnUrl}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#1D4ED8]/30 bg-[#1D4ED8]/10 px-3.5 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8]/15 dark:text-[#3B82F6] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/10 transition-colors"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>Back to {storeName || fromSlug}</span>
    </Link>
  );
}

function OriginStorefrontBanner() {
  const searchParams = useSearchParams();
  const fromSlug = searchParams?.get("from");
  const storeName = searchParams?.get("name");

  if (!fromSlug) return null;
  const returnUrl = `/${fromSlug}`;

  return (
    <div className="border-b border-[#1D4ED8]/20 bg-[#1D4ED8]/5 px-4 py-2.5 text-xs text-[#0B1220] dark:border-[#3B82F6]/20 dark:bg-[#3B82F6]/10 dark:text-[#F1F5FF]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Store className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6] shrink-0" />
          <span>
            Viewing terms for <strong>{storeName || fromSlug}</strong> shop.
          </span>
        </div>
        <Link
          href={returnUrl}
          className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline dark:text-[#3B82F6] shrink-0"
        >
          <span>Back to Shop</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

function OriginStorefrontTabs({ currentSlug }: { currentSlug: "about" | "faq" | "reviews" | "terms" | "refund-policy" | "privacy" }) {
  const searchParams = useSearchParams();
  const fromSlug = searchParams?.get("from");
  const storeName = searchParams?.get("name");

  const querySuffix = fromSlug
    ? `?from=${encodeURIComponent(fromSlug)}${storeName ? `&name=${encodeURIComponent(storeName)}` : ""}`
    : "";

  return (
    <div className="border-t border-[#D8DFEE] bg-[#EAEEF7]/70 dark:border-[#242E47] dark:bg-[#070A12]/70">
      <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8 no-scrollbar">
        {LEGAL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentSlug === tab.slug;
          return (
            <Link
              key={tab.slug}
              href={`${tab.href}${querySuffix}`}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[#1D4ED8]/10 text-[#1D4ED8] ring-1 ring-[#1D4ED8]/25 dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] dark:ring-[#3B82F6]/30"
                  : "text-[#4F5D78] hover:bg-[#D8DFEE]/60 hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:bg-[#161D31] dark:hover:text-[#F1F5FF]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function OriginStorefrontCtaCard() {
  const searchParams = useSearchParams();
  const fromSlug = searchParams?.get("from");
  const storeName = searchParams?.get("name");

  if (!fromSlug) return null;
  const returnUrl = `/${fromSlug}`;

  return (
    <div className="mt-8 rounded-xl border border-[#1D4ED8]/25 bg-[#FFFFFF] p-6 sm:p-8 text-center space-y-3 dark:border-[#3B82F6]/25 dark:bg-[#0E1320]">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/25">
        <Store className="h-6 w-6" />
      </div>
      <div>
        <h3 className="font-display text-base font-bold text-[#0B1220] dark:text-[#F1F5FF]">
          Ready to buy from {storeName || fromSlug}?
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-[#4F5D78] dark:text-[#8F9EBC] max-w-md mx-auto">
          Go back to the shop anytime to pick your data plan and pay with MoMo.
        </p>
      </div>
      <div className="pt-2 flex justify-center">
        <Link
          href={returnUrl}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:text-white dark:hover:bg-[#60A5FA] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {storeName || fromSlug}</span>
        </Link>
      </div>
    </div>
  );
}

export function LegalPageShell({
  currentSlug,
  title,
  badge,
  lastUpdated,
  description,
  supportEmail = "support@dataplaza.net",
  supportPhone = "",
  whatsappDigits = null,
  children,
}: LegalPageShellProps) {
  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-[#0B1220] dark:bg-[#070A12] dark:text-[#F1F5FF] flex flex-col justify-between selection:bg-[#1D4ED8] selection:text-white">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#D8DFEE] bg-[#F4F6FB]/95 backdrop-blur-md dark:border-[#242E47] dark:bg-[#070A12]/95 print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 group transition-transform hover:scale-[1.01] active:scale-[0.99]"
            >
              <BrandLogo size="sm" showTagline={false} />
            </Link>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                Info &amp; Policies
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handlePrint}
              type="button"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-[#D8DFEE] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-[#EAEEF7] dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:hover:bg-[#161D31] transition-colors"
              title="Print page"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            <Suspense fallback={null}>
              <OriginStorefrontHeader />
            </Suspense>
            <Link
              href="/login"
              className="rounded-xl border border-[#D8DFEE] bg-[#EAEEF7] px-3 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-[#D8DFEE] dark:border-[#242E47] dark:bg-[#161D31] dark:text-[#F1F5FF] dark:hover:bg-[#242E47] transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="hidden sm:inline-flex rounded-xl bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:text-white dark:hover:bg-[#60A5FA] transition-colors"
            >
              Open Account
            </Link>
          </div>
        </div>

        {/* Policy Tab Switcher */}
        <Suspense fallback={null}>
          <OriginStorefrontTabs currentSlug={currentSlug} />
        </Suspense>
      </header>

      {/* Origin Storefront Banner if navigated from a storefront */}
      <Suspense fallback={null}>
        <OriginStorefrontBanner />
      </Suspense>

      {/* Hero Header (Midnight Ink Architectural Band) */}
      <div className="relative z-10 border-b border-[#1E2A44] bg-[#0B1220] px-4 py-10 sm:px-6 lg:px-8 text-[#F1F5FF] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 88% 15%, rgba(29, 78, 216, 0.25), transparent 45%), radial-gradient(circle at 12% 88%, rgba(255, 79, 23, 0.14), transparent 45%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-4xl text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B82F6]/35 bg-[#1D4ED8]/20 px-3 py-1 text-xs font-bold text-[#93C5FD]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {badge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2A44] bg-[#0E1320]/90 px-3 py-1 text-xs font-medium text-[#8F9EBC]">
              <Clock className="h-3 w-3 text-[#FF6B3D]" />
              {lastUpdated}
            </span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#F1F5FF] sm:text-4xl lg:text-5xl">
            {title}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-[#8F9EBC] leading-relaxed max-w-3xl">
            {description}
          </p>
        </div>
      </div>

      {/* Document Content */}
      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-xl border border-[#D8DFEE] bg-[#FFFFFF] p-6 sm:p-10 dark:border-[#242E47] dark:bg-[#0E1320]">
          {children}
        </div>

        {/* Quick Contact & Escalation Box */}
        <div className="mt-8 rounded-xl border border-[#D8DFEE] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#242E47] dark:bg-[#0E1320]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[#0B1220] dark:text-[#F1F5FF] flex items-center gap-2">
                <span>Need help?</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#4F5D78] dark:text-[#8F9EBC]">
                Our support team is here every day from 5:00 AM to 11:59 PM GMT.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:text-white dark:hover:bg-[#60A5FA] transition-colors"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{supportEmail}</span>
              </a>
              {supportPhone ? (
                <a
                  href={whatsappDigits ? `https://wa.me/${whatsappDigits}` : `tel:${supportPhone}`}
                  target={whatsappDigits ? "_blank" : undefined}
                  rel={whatsappDigits ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8DFEE] bg-[#EAEEF7] px-3.5 py-2 text-xs font-semibold text-[#0B1220] hover:bg-[#D8DFEE] dark:border-[#242E47] dark:bg-[#161D31] dark:text-[#F1F5FF] dark:hover:bg-[#242E47] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
                  <span className="font-mono">{supportPhone}</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>

        {/* Return to Origin Storefront CTA Card */}
        <Suspense fallback={null}>
          <OriginStorefrontCtaCard />
        </Suspense>
      </main>

      {/* Global Footer (Midnight Ink) */}
      <footer className="relative z-10 border-t border-[#1E2A44] bg-[#0B1220] px-4 py-8 sm:px-6 lg:px-8 text-xs text-[#8F9EBC] print:hidden">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <BrandLogo size="sm" href="/" variant="dark" showTagline={false} />
            <span className="text-[#8F9EBC]">
              &copy; {new Date().getFullYear()} DataPlazaGH
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs">
            <Link
              href="/terms"
              className={`hover:text-[#F1F5FF] transition-colors ${
                currentSlug === "terms" ? "font-semibold text-[#60A5FA]" : ""
              }`}
            >
              Terms of Service
            </Link>
            <span className="text-[#242E47]">·</span>
            <Link
              href="/refund-policy"
              className={`hover:text-[#F1F5FF] transition-colors ${
                currentSlug === "refund-policy" ? "font-semibold text-[#60A5FA]" : ""
              }`}
            >
              Refund Policy
            </Link>
            <span className="text-[#242E47]">·</span>
            <Link
              href="/privacy"
              className={`hover:text-[#F1F5FF] transition-colors ${
                currentSlug === "privacy" ? "font-semibold text-[#60A5FA]" : ""
              }`}
            >
              Privacy Policy
            </Link>
            <span className="text-[#242E47]">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#60A5FA]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Paystack Secured
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
