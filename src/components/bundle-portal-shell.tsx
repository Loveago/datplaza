"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Zap,
  ShoppingCart,
  ClipboardList,
  Users,
  Package,
  Wallet,
  ArrowLeftRight,
  ShieldCheck,
  Code2,
  Store,
  BarChart3,
  Shield,
  Search,
  Sun,
  Moon,
  Headphones,
  Menu,
  X,
  LogOut,
  Share2,
  Plus,
  Clock,
  HelpCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { useTheme } from "next-themes";
import { NotificationCenter } from "@/components/notifications/notification-center";
import { AnnouncementBar } from "@/components/announcement-bar";
import { PopupAnnouncementModal, type PopupAnnouncementData } from "@/components/popup-announcement-modal";
import { UserWalkthrough, TourLauncherButton } from "@/components/onboarding/user-walkthrough";
import { SystemChatWidget } from "@/components/chat/system-chat-widget";
import { InstallAppButton, InstallAppBanner } from "@/components/pwa/install-app-prompt";
import { cn } from "@/lib/utils";
import { formatGHS } from "@/lib/types";
import type { AuthUser } from "@/lib/types";

interface BundlePortalShellProps {
  user: AuthUser;
  children: React.ReactNode;
  announcement?: string | null;
  offlineNotice?: string | null;
  popupAnnouncement?: PopupAnnouncementData | null;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/buy-now", label: "Buy Data", icon: Zap },
  { href: "/dashboard/send", label: "Send to Many", icon: ShoppingCart },
  { href: "/dashboard/orders", label: "Orders", icon: ClipboardList },
  { href: "/dashboard/customers", label: "Customers", icon: Users },
  { href: "/dashboard/packages", label: "Data Plans", icon: Package },
  { href: "/dashboard/billing", label: "My Money", icon: Wallet },
  { href: "/dashboard/transactions", label: "History", icon: ArrowLeftRight },
  { href: "/dashboard/mtn-verification", label: "Check MTN", icon: ShieldCheck },
  { href: "/dashboard/afa", label: "AFA Sign Up", icon: ShieldCheck },
  { href: "/dashboard/api", label: "API", icon: Code2 },
  { href: "/dashboard/storefront", label: "My Storefront", icon: Store },
  { href: "/dashboard/affiliate", label: "Subagent", icon: Share2 },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin", label: "Admin", icon: Shield, adminOnly: true },
];

const BOTTOM_NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/send", label: "Send Many", icon: ShoppingCart },
  { href: "/dashboard/orders", label: "Orders", icon: ClipboardList },
  { href: "/dashboard/billing", label: "My Money", icon: Wallet },
];

export function BundlePortalShell({ user, announcement, offlineNotice, popupAnnouncement, children }: BundlePortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isAdmin = user.role === "ADMIN" || user.role === "MANAGER";

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.adminOnly && !isAdmin) return false;
    return true;
  });

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  const getUserInitials = (name?: string, email?: string) => {
    if (name) {
      const parts = name.trim().split(" ");
      if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      return name.slice(0, 2).toUpperCase();
    }
    if (email) return email.slice(0, 2).toUpperCase();
    return "DP";
  };

  const isDarkMode = mounted && (resolvedTheme === "dark" || theme === "dark");

  return (
    <div className="min-h-screen bg-[#F4F6FB] dark:bg-[#070A12] text-[#0B1220] dark:text-[#F1F5FF] flex flex-col font-sans transition-colors duration-200 antialiased selection:bg-[#1D4ED8] selection:text-white">
      <PopupAnnouncementModal announcement={popupAnnouncement} />

      {/* ── STICKY TOP CHROME (2px ACCENT STRIPE + ANNOUNCEMENT + 56px TOPBAR) ── */}
      <div className="sticky top-0 z-30 w-full">
        {/* Signature DataPlazaGH 2px Cobalt-to-Coral top stripe */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#FF4F17]" />

        {/* Global Announcement Bar */}
        {announcement && <AnnouncementBar text={announcement} />}

        {/* 56px Topbar */}
        <header className="relative h-14 border-b border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF]/95 dark:bg-[#0E1320]/95 backdrop-blur-md flex items-center justify-between gap-2 px-2.5 sm:px-4 lg:px-5 w-full max-w-full">
          {/* Left: Mobile trigger & Brand */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 -ml-1 rounded-lg text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] shrink-0 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo
              size="sm"
              showTagline={true}
              taglineClassName="hidden sm:block"
              className="shrink min-w-0"
              href="/dashboard"
            />
          </div>

          {/* Center: ⌘K Search Bar */}
          <div className="hidden md:flex items-center max-w-md w-full mx-6">
            <div className="relative w-full">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4F5D78] dark:text-[#8F9EBC] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search plans, orders, or customers..."
                className="w-full h-9 bg-[#EAEEF7] dark:bg-[#161D31] border border-[#D8DFEE] dark:border-[#242E47] rounded-lg pl-8 pr-11 text-xs text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#4F5D78] dark:placeholder:text-[#8F9EBC] outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] focus:bg-[#FFFFFF] dark:focus:bg-[#0E1320] transition-colors"
              />
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] bg-[#FFFFFF] dark:bg-[#0E1320] border border-[#D8DFEE] dark:border-[#242E47] text-[#4F5D78] dark:text-[#8F9EBC] px-1.5 py-0.5 rounded font-mono pointer-events-none">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Right: Desktop Balance + Top Up, Tour, Notifications, Theme Pill, User Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Monospace Balance Readout + Cobalt Top Up (Desktop) */}
            <div className="hidden lg:flex items-center rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] overflow-hidden shrink-0">
              <Link
                href="/dashboard/billing"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold tabular-nums text-[#0B1220] dark:text-[#F1F5FF] hover:bg-black/5 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
                title="My Money"
              >
                <Wallet className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6] shrink-0" />
                <span>{formatGHS(user.balance || 0)}</span>
              </Link>
              <Link
                href="/dashboard/billing/top-up"
                className="flex items-center gap-1 px-3 py-1.5 bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] text-white text-[11px] font-semibold transition-colors whitespace-nowrap"
                title="Top Up Wallet"
              >
                <Plus className="h-3 w-3 shrink-0 stroke-[2.5]" />
                <span>Top Up</span>
              </Link>
              <Link
                href="/dashboard/billing/send-claim"
                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors whitespace-nowrap border-l border-white/15"
                title="Send & Claim"
              >
                <span>Send &amp; Claim</span>
              </Link>
            </div>

            {/* Install App Button (auto-hides once installed) */}
            <InstallAppButton label="Install" className="hidden sm:inline-flex" />

            {/* Interactive Tour Launcher (Desktop) */}
            <TourLauncherButton className="hidden lg:flex" />

            {/* Notification Center */}
            <NotificationCenter user={user} admin={isAdmin} announcement={announcement} />

            {/* Theme Toggle Pill (Sun / Moon) */}
            {mounted && (
              <div
                className="flex items-center rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] p-0.5 shrink-0"
                role="group"
                aria-label="Theme toggle"
              >
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  aria-label="Switch to Light Mode"
                  title="Light Mode"
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer",
                    !isDarkMode
                      ? "bg-[#FFFFFF] text-[#FF4F17] shadow-xs"
                      : "text-[#8F9EBC] hover:text-[#F1F5FF]"
                  )}
                >
                  <Sun className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  aria-label="Switch to Dark Mode"
                  title="Dark Mode"
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer",
                    isDarkMode
                      ? "bg-[#1D4ED8]/25 text-[#60A5FA] shadow-xs"
                      : "text-[#4F5D78] hover:text-[#0B1220]"
                  )}
                >
                  <Moon className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* User Profile Menu (Desktop) */}
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-[#D8DFEE] dark:border-[#242E47]">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:pointer-events-none shrink-0"
                title="View account"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1220] dark:bg-[#3B82F6] text-white font-display font-bold text-xs shadow-xs">
                  {getUserInitials(user.name, user.email)}
                </div>
              </button>

              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] leading-tight max-w-[110px] truncate">
                    {user.username || user.name || "Account"}
                  </span>
                  <span className="rounded-md bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#60A5FA] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/30 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                    {user.role}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="flex p-1.5 rounded-lg text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#DC2626] dark:hover:text-[#F87171] hover:bg-[#DC2626]/10 transition-colors cursor-pointer"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* ── BODY: ARCHITECTURAL MIDNIGHT SIDEBAR (240px) + WORKSPACE ──────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* DESKTOP SIDEBAR — Architectural Midnight Ink (#0B1220) in BOTH light & dark mode */}
        <aside className="hidden lg:flex flex-col w-60 bg-[#0B1220] border-r border-[#1E2A44] shrink-0 overflow-y-auto p-3 space-y-5 text-[#94A3B8]">
          {/* Subtle section header */}
          <div className="px-2 pt-1 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
              Workspace
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF4F17]" />
          </div>

          {/* Main Navigation List */}
          <nav className="space-y-0.5 flex-1">
            {visibleNavItems.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors group",
                    isActive
                      ? "bg-[#1D4ED8]/25 text-white font-semibold"
                      : "text-[#94A3B8] hover:text-white hover:bg-white/[0.06]"
                  )}
                >
                  {/* Signal Coral Left Active Indicator Bar */}
                  {isActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#FF4F17]" />
                  )}
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-[#60A5FA]"
                        : "text-[#64748B] group-hover:text-[#E2E8F0]"
                    )}
                  />
                  <span className="truncate flex-1">{item.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B3D] shrink-0" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* DataPlazaGH Support & Status Footer */}
          <div className="mt-auto pt-3 space-y-2.5 border-t border-[#1E2A44]">
            <Link
              href="/admin/chat"
              className="group flex items-center justify-between p-3 rounded-xl border border-[#1E2A44] bg-[#111A2E] hover:border-[#3B82F6]/50 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8]/20 text-[#60A5FA] border border-[#3B82F6]/25">
                  <Headphones className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">DataPlazaGH Help</div>
                  <div className="text-[10px] text-[#8F9EBC]">24/7 Live Chat</div>
                </div>
              </div>
              <span className="text-xs text-[#64748B] group-hover:text-[#FF6B3D] group-hover:translate-x-0.5 transition-all">
                →
              </span>
            </Link>

            <div className="flex items-center justify-between px-2 py-1 text-[10px] text-[#64748B]">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF4F17] shadow-[0_0_8px_#FF4F17]" />
                <span className="text-[#94A3B8]">All Networks Online</span>
              </span>
              <span className="font-mono text-[#64748B]">GMT</span>
            </div>
          </div>
        </aside>

        {/* MOBILE DRAWER (Architectural Midnight Ink) */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden animate-in fade-in duration-200">
            <div
              className="fixed inset-0 bg-[#070A12]/70 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative flex flex-col w-[85%] max-w-xs bg-[#0B1220] border-r border-[#1E2A44] p-4 space-y-4 z-10 overflow-y-auto text-[#94A3B8]">
              {/* Top Coral-Cobalt stripe inside drawer */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#FF4F17]" />

              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#1E2A44] pt-1">
                <BrandLogo size="sm" variant="dark" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[#8F9EBC] hover:text-white p-1 rounded-lg hover:bg-white/[0.06]"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* User Account Brief */}
              <div className="rounded-xl border border-[#1E2A44] bg-[#111A2E] p-3 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-white font-display font-bold text-xs shadow-xs">
                  {getUserInitials(user.name, user.email)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-semibold text-white truncate">
                      {user.name || "Account"}
                    </p>
                    <span className="rounded-md bg-[#3B82F6]/20 text-[#60A5FA] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider shrink-0">
                      {user.role}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono tabular-nums text-[#FF8559] font-semibold mt-0.5">
                    {formatGHS(user.balance || 0)}
                  </p>
                </div>
              </div>

              <nav className="space-y-0.5">
                {visibleNavItems.map((item) => {
                  const isActive =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "relative flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium min-h-[42px] transition-colors",
                        isActive
                          ? "bg-[#1D4ED8]/25 text-white font-semibold"
                          : "text-[#94A3B8] hover:text-white hover:bg-white/[0.06]"
                      )}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#FF4F17]" />
                      )}
                      <Icon className={cn("h-4 w-4", isActive ? "text-[#60A5FA]" : "text-[#64748B]")} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="pt-2 border-t border-[#1E2A44] mt-auto space-y-1">
                {mounted && (
                  <button
                    type="button"
                    onClick={() => setTheme(isDarkMode ? "light" : "dark")}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium text-[#F1F5FF] hover:bg-white/[0.06] transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      {isDarkMode ? <Moon className="h-4 w-4 text-[#60A5FA]" /> : <Sun className="h-4 w-4 text-[#FF6B3D]" />}
                      <span>{isDarkMode ? "Dark Mode" : "Light Mode"}</span>
                    </span>
                    <span className="text-[10px] text-[#8F9EBC]">Switch</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-[#F87171] hover:bg-[#DC2626]/15 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
                <div className="pt-2 text-center text-[11px] text-[#64748B]">
                  DataPlazaGH · Simple Data &amp; Airtime
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MAIN PAGE VIEWPORT */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-6 pb-28 lg:pb-6 flex flex-col justify-between w-full max-w-full">
          <div className="max-w-7xl mx-auto space-y-5 w-full">
            {/* ── MOBILE ACCOUNT & BALANCE STRIP ── */}
            <div className="lg:hidden space-y-2.5">
              {/* Row 1: User Pill + Tour + Log Out */}
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard/profile"
                  className="flex items-center gap-2.5 flex-1 min-w-0 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] pl-1.5 pr-3 py-1.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1220] dark:bg-[#3B82F6] text-white font-display font-bold text-xs">
                    {getUserInitials(user.name, user.email)}
                  </div>
                  <span className="text-sm font-semibold text-[#0B1220] dark:text-[#F1F5FF] truncate flex-1">
                    {user.username || user.name || "Account"}
                  </span>
                  <span className="rounded-md bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#60A5FA] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0">
                    {user.role}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-user-walkthrough"))}
                  className="flex h-11 items-center gap-1.5 rounded-xl border border-[#FF4F17]/30 dark:border-[#FF6B3D]/30 bg-[#FF4F17]/10 dark:bg-[#FF6B3D]/15 px-3.5 text-xs font-semibold text-[#E03E0B] dark:text-[#FF8559] shrink-0 cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4 text-[#FF4F17] dark:text-[#FF6B3D] shrink-0" />
                  <span>Tour</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Log out"
                  title="Log out"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#DC2626] dark:hover:text-[#F87171] shrink-0 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>

              {/* Row 2: My Money Card + Top Up & Send & Claim Buttons */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] px-3 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#60A5FA]">
                    <Wallet className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#4F5D78] dark:text-[#8F9EBC]">
                      My Balance
                    </div>
                    <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0B1220] dark:text-[#F1F5FF] truncate">
                      {formatGHS(user.balance || 0)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href="/dashboard/billing/top-up"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-2.5 py-2 text-[11px] font-semibold text-white shrink-0 whitespace-nowrap transition-colors"
                  >
                    <Plus className="h-3 w-3 stroke-[2.5]" />
                    <span>Top Up</span>
                  </Link>
                  <Link
                    href="/dashboard/billing/send-claim"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 px-2.5 py-2 text-[11px] font-semibold text-white shrink-0 whitespace-nowrap transition-colors"
                  >
                    <span>Send &amp; Claim</span>
                  </Link>
                </div>
              </div>
            </div>

            {offlineNotice && (
              <div className="flex items-start gap-3 rounded-xl border border-[#FF4F17]/30 bg-[#FF4F17]/10 px-4 py-3 text-xs text-[#9A3412] dark:border-[#FF6B3D]/30 dark:bg-[#FF6B3D]/10 dark:text-[#FF8559]">
                <Clock className="h-4 w-4 shrink-0 mt-0.5 text-[#FF4F17] dark:text-[#FF6B3D]" />
                <div>
                  <p className="font-semibold">Data Plans Paused Right Now</p>
                  <p className="mt-0.5 opacity-90">{offlineNotice}</p>
                </div>
              </div>
            )}
            {children}
          </div>

          {/* Global Bottom Footer */}
          <footer className="mt-10 border-t border-[#D8DFEE] dark:border-[#242E47] pt-4 text-xs text-[#4F5D78] dark:text-[#8F9EBC] w-full max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <span>DataPlazaGH © {new Date().getFullYear()} · All Rights Reserved</span>
                <span>·</span>
                <Link href="/about" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors">
                  About Us
                </Link>
                <span>·</span>
                <Link href="/faq" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors">
                  FAQs
                </Link>
                <span>·</span>
                <Link href="/reviews" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors">
                  Reviews
                </Link>
                <span>·</span>
                <Link href="/terms" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors">
                  Terms
                </Link>
                <span>·</span>
                <Link href="/refund-policy" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors">
                  Refunds
                </Link>
                <span>·</span>
                <Link href="/privacy" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors">
                  Privacy
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span>
                  Powered by <span className="font-semibold text-[#0B1220] dark:text-[#F1F5FF]">DataPlazaGH</span>
                </span>
                <span>·</span>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6]" />
                  <span>Network: Online</span>
                </div>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* ── MOBILE BOTTOM NAVIGATION DOCK ─────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#0E1320]/95 backdrop-blur-xl border-t border-[#D8DFEE] dark:border-[#242E47] px-1 pt-1.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] flex items-center justify-around">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center py-0.5 px-1 rounded-lg transition-colors min-w-[52px] text-center",
                isActive
                  ? "text-[#1D4ED8] dark:text-[#60A5FA]"
                  : "text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF]"
              )}
            >
              {isActive && (
                <span className="absolute -top-1.5 h-[2px] w-7 rounded-full bg-[#FF4F17]" />
              )}
              <div
                className={cn(
                  "p-1 rounded-lg transition-colors",
                  isActive && "bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#60A5FA]"
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={cn(
                  "text-[10px] mt-0.5 tracking-tight leading-none truncate max-w-[62px]",
                  isActive ? "font-semibold text-[#1D4ED8] dark:text-[#60A5FA]" : "font-medium"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Floating System Support Chat Bubble */}
      <SystemChatWidget user={user} />

      {/* Interactive Page-by-Page Walkthrough Tour */}
      <UserWalkthrough userName={user.name} />

      {/* Persistent Install App Prompt (auto-hides once installed) */}
      <InstallAppBanner className="bottom-20 lg:bottom-5 sm:bottom-5" />
    </div>
  );
}

export { BundlePortalShell as CommonTechShell };
export type { BundlePortalShellProps as CommonTechShellProps };
