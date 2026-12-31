"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  Users,
  Wallet,
  Banknote,
  MessageSquare,
  Ticket,
  Store,
  Package,
  Receipt,
  Tag,
  CreditCard,
  FileBarChart,
  Code2,
  Settings,
  ScrollText,
  Activity,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Bell,
  ChevronRight,
  PlusCircle,
  Clock,
  ShieldAlert,
  Search,
  Sun,
  Moon,
  Share2,
  TrendingUp,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { useToast } from "@/components/toast";
import { useNavBadges } from "@/components/app-nav";
import { ManualCreditDialog } from "@/components/admin/manual-credit-dialog";
import { SystemChatWidget } from "@/components/chat/system-chat-widget";
import { useTheme } from "next-themes";
import { AnnouncementBar } from "@/components/announcement-bar";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/lib/types";

interface AdminShellProps {
  user: AuthUser;
  children: React.ReactNode;
  allowedNavHrefs?: string[];
  supportWhatsapp?: string;
  announcement?: string;
}

interface NavLinkItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: string;
  highlight?: boolean;
}

interface NavGroup {
  title: string;
  items: NavLinkItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Main",
    items: [
      { href: "/admin", label: "Home", icon: LayoutDashboard },
      { href: "/admin/notifications", label: "Messages", icon: Bell },
      { href: "/admin/reports", label: "Reports", icon: FileBarChart },
      { href: "/admin/profits", label: "Profit", icon: TrendingUp },
      { href: "/admin/audit-logs", label: "Activity Log", icon: ScrollText },
    ],
  },
  {
    title: "Orders & Checks",
    items: [
      { href: "/admin/orders", label: "Orders", icon: Layers, badgeKey: "/admin/orders" },
      { href: "/admin/order-api-logs", label: "API Logs", icon: Activity },
      { href: "/admin/mtn-verification", label: "Check MTN", icon: ShieldCheck, badgeKey: "/admin/mtn-verification" },
      { href: "/admin/mtn-verification/bulk-check", label: "Bulk Check", icon: FileSpreadsheet },
      { href: "/admin/delivery-reports", label: "Issues", icon: AlertTriangle, badgeKey: "/admin/delivery-reports" },
      { href: "/admin/refund-requests", label: "Refunds", icon: Banknote, badgeKey: "/admin/refund-requests" },
      { href: "/admin/exports", label: "Downloads", icon: FileSpreadsheet },
    ],
  },
  {
    title: "Money",
    items: [
      { href: "/admin/billing", label: "MoMo & Bills", icon: CreditCard },
      { href: "/admin/wallets", label: "Wallets", icon: Wallet },
      { href: "/admin/storefronts/withdrawals", label: "Shop Payouts", icon: Banknote, badgeKey: "/admin/storefronts/withdrawals" },
    ],
  },
  {
    title: "Data & Prices",
    items: [
      { href: "/admin/guest-store", label: "Guest Store Prices", icon: Receipt },
      { href: "/admin/packages", label: "Data Plans", icon: Package },
      { href: "/admin/pricing", label: "Price Groups", icon: Receipt },
      { href: "/admin/promo-pricing", label: "Promo Pricing", icon: Tag },
    ],
  },
  {
    title: "People & Shops",
    items: [
      { href: "/admin/users", label: "Users", icon: Users },
      { href: "/admin/affiliates", label: "Invite & Earn", icon: Share2 },
      { href: "/admin/users/signup-codes", label: "Join Codes", icon: Ticket },
      { href: "/admin/storefronts", label: "Shops", icon: Store, badgeKey: "/admin/storefronts" },
      { href: "/admin/afa", label: "AFA Sign Up", icon: ShieldCheck },
      { href: "/admin/chat", label: "Live Chat", icon: MessageSquare },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/settings", label: "App Settings", icon: Settings },
      { href: "/admin/api", label: "API Keys", icon: Code2, badgeKey: "/admin/api" },
    ],
  },
];

export function AdminShell({ user, children, allowedNavHrefs, announcement }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const badges = useNavBadges(true);
  const { theme, setTheme, resolvedTheme } = useTheme();

  const [mounted, setMounted] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [creditDialogOpen, setCreditDialogOpen] = React.useState(false);
  const [alertsDropdownOpen, setAlertsDropdownOpen] = React.useState(false);
  const [gmtTime, setGmtTime] = React.useState<string>("");
  const [halted, setHalted] = React.useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const alertsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!alertsDropdownOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setAlertsDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAlertsDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [alertsDropdownOpen]);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Live GMT Clock
  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setGmtTime(
        now.toLocaleTimeString("en-GB", {
          timeZone: "UTC",
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }) + " GMT"
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check Killswitch / Halt status
  React.useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.order_processing_halted === "true") {
          setHalted(true);
        }
      })
      .catch(() => {});
  }, []);

  // Close mobile drawer on navigation
  React.useEffect(() => {
    setMobileMenuOpen(false);
    setAlertsDropdownOpen(false);
  }, [pathname]);

  const totalAlertsCount =
    (badges["/admin/orders"]?.count ?? 0) +
    (badges["/admin/delivery-reports"]?.count ?? 0) +
    (badges["/admin/storefronts/withdrawals"]?.count ?? 0) +
    (badges["/admin/mtn-verification"]?.count ?? 0) +
    (badges["/admin/storefronts"]?.count ?? 0) +
    (badges["/admin/api"]?.count ?? 0) +
    (badges["/admin/refund-requests"]?.count ?? 0);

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
      {/* ── STICKY TOP CHROME (2px BRAND STRIPE + HALT + ANNOUNCEMENT + 56px TOPBAR) ── */}
      <div className="sticky top-0 z-30 w-full">
        {/* Crisp 2px Cobalt-to-Coral architectural stripe */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#FF4F17]" />

        {/* Top Banner if Emergency Halt is Active */}
        {halted && (
          <div className="bg-[#DC2626] text-white border-b border-red-700 px-4 py-2 text-xs font-medium flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>IMPORTANT: All orders are paused right now.</span>
            </div>
            <Link
              href="/admin/settings"
              className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/25 transition-colors"
            >
              Resume Orders →
            </Link>
          </div>
        )}

        {/* Global Announcement Bar */}
        {announcement && <AnnouncementBar text={announcement} />}

        {/* 56px Top Bar */}
        <header className="h-14 border-b border-[#D8DFEE] dark:border-[#242E47] bg-white/95 dark:bg-[#0E1320]/95 backdrop-blur-md flex items-center justify-between gap-1.5 px-2.5 sm:px-4 lg:px-5 w-full max-w-full">
          {/* Left: Mobile trigger & Brand */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 -ml-1 rounded-lg text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] shrink-0"
              aria-label="Toggle navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo size="sm" showTagline={true} taglineClassName="hidden sm:block" href="/admin" />
              <span className="hidden sm:inline-flex items-center rounded-md bg-[#FF4F17]/10 dark:bg-[#FF6B3D]/15 text-[#FF4F17] dark:text-[#FF6B3D] px-2 py-0.5 text-[10px] font-display font-bold uppercase tracking-widest border border-[#FF4F17]/30 dark:border-[#FF6B3D]/35 shrink-0">
                ADMIN
              </span>
            </div>
          </div>

          {/* Center: Search input */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#4F5D78] dark:text-[#8F9EBC]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders, users, or logs..."
                className="w-full h-9 pl-8 pr-11 rounded-lg text-xs bg-[#F4F6FB] dark:bg-[#161D31] border border-[#D8DFEE] dark:border-[#242E47] text-[#0B1220] dark:text-[#F1F5FF] placeholder-[#4F5D78] dark:placeholder-[#8F9EBC] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] transition-colors"
              />
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] bg-white dark:bg-[#0E1320] border border-[#D8DFEE] dark:border-[#242E47] text-[#4F5D78] dark:text-[#8F9EBC] px-1.5 py-0.5 rounded font-mono pointer-events-none">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Right: Actions, Live Clock, Notifications, Theme Toggle, User Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Live GMT Clock */}
            {gmtTime && (
              <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#EAEEF7] dark:bg-[#161D31] border border-[#D8DFEE] dark:border-[#242E47] text-[#0B1220] dark:text-[#F1F5FF] text-[11px] font-mono tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
                <span>{gmtTime}</span>
              </div>
            )}

            {/* Quick Add Money Shortcut */}
            <button
              type="button"
              onClick={() => setCreditDialogOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] dark:text-[#070A12] text-white text-xs font-semibold transition-colors active:scale-95"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Add Money</span>
            </button>

            {/* Alerts Dropdown Button */}
            <div className="relative" ref={alertsRef}>
              <button
                type="button"
                onClick={() => setAlertsDropdownOpen(!alertsDropdownOpen)}
                className="relative h-8 w-8 flex items-center justify-center rounded-lg text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF] bg-[#EAEEF7] dark:bg-[#161D31] border border-[#D8DFEE] dark:border-[#242E47] transition-colors"
                title="Alerts"
              >
                <Bell className="h-4 w-4" />
                {totalAlertsCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF4F17] px-1 text-[9px] font-bold font-mono tabular-nums text-white ring-2 ring-white dark:ring-[#0E1320]">
                    {totalAlertsCount}
                  </span>
                )}
              </button>

              {alertsDropdownOpen && (
                <div className="fixed right-3 top-24 w-[min(calc(100vw-1.5rem),20rem)] max-w-[calc(100vw-1.5rem)] sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-80 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] shadow-lg p-3 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between pb-2 border-b border-[#D8DFEE] dark:border-[#242E47] text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
                    <span className="font-display">Alerts</span>
                    <span className="text-[10px] text-[#FF4F17] dark:text-[#FF6B3D] font-mono tabular-nums">
                      {totalAlertsCount} waiting
                    </span>
                  </div>
                  <div className="divide-y divide-[#D8DFEE] dark:divide-[#242E47] py-1 text-xs">
                    <Link
                      href="/admin/orders"
                      onClick={() => setAlertsDropdownOpen(false)}
                      className="flex items-center justify-between py-2.5 px-2 hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] rounded-lg text-[#0B1220] dark:text-[#F1F5FF]"
                    >
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-[#D97706] dark:text-[#F59E0B]" />
                        <span>Waiting Orders</span>
                      </div>
                      <span className="font-bold text-[#D97706] dark:text-[#F59E0B] font-mono tabular-nums">
                        {badges["/admin/orders"]?.count ?? 0}
                      </span>
                    </Link>
                    <Link
                      href="/admin/delivery-reports"
                      onClick={() => setAlertsDropdownOpen(false)}
                      className="flex items-center justify-between py-2.5 px-2 hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] rounded-lg text-[#0B1220] dark:text-[#F1F5FF]"
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" />
                        <span>Open Issues</span>
                      </div>
                      <span className="font-bold text-[#DC2626] dark:text-[#EF4444] font-mono tabular-nums">
                        {badges["/admin/delivery-reports"]?.count ?? 0}
                      </span>
                    </Link>
                    <Link
                      href="/admin/refund-requests"
                      onClick={() => setAlertsDropdownOpen(false)}
                      className="flex items-center justify-between py-2.5 px-2 hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] rounded-lg text-[#0B1220] dark:text-[#F1F5FF]"
                    >
                      <div className="flex items-center gap-2">
                        <Banknote className="h-4 w-4 text-rose-500" />
                        <span>Refund Requests</span>
                      </div>
                      <span className="font-bold text-rose-500 font-mono tabular-nums">
                        {badges["/admin/refund-requests"]?.count ?? 0}
                      </span>
                    </Link>
                    <Link
                      href="/admin/storefronts/withdrawals"
                      onClick={() => setAlertsDropdownOpen(false)}
                      className="flex items-center justify-between py-2.5 px-2 hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] rounded-lg text-[#0B1220] dark:text-[#F1F5FF]"
                    >
                      <div className="flex items-center gap-2">
                        <Banknote className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                        <span>Shop Payouts</span>
                      </div>
                      <span className="font-bold text-[#1D4ED8] dark:text-[#3B82F6] font-mono tabular-nums">
                        {badges["/admin/storefronts/withdrawals"]?.count ?? 0}
                      </span>
                    </Link>
                    <Link
                      href="/admin/storefronts"
                      onClick={() => setAlertsDropdownOpen(false)}
                      className="flex items-center justify-between py-2.5 px-2 hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] rounded-lg text-[#0B1220] dark:text-[#F1F5FF]"
                    >
                      <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                        <span>New Shops</span>
                      </div>
                      <span className="font-bold text-[#1D4ED8] dark:text-[#3B82F6] font-mono tabular-nums">
                        {badges["/admin/storefronts"]?.count ?? 0}
                      </span>
                    </Link>
                    <Link
                      href="/admin/api"
                      onClick={() => setAlertsDropdownOpen(false)}
                      className="flex items-center justify-between py-2.5 px-2 hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] rounded-lg text-[#0B1220] dark:text-[#F1F5FF]"
                    >
                      <div className="flex items-center gap-2">
                        <Code2 className="h-4 w-4 text-[#D97706] dark:text-[#F59E0B]" />
                        <span>API Requests</span>
                      </div>
                      <span className="font-bold text-[#D97706] dark:text-[#F59E0B] font-mono tabular-nums">
                        {badges["/admin/api"]?.count ?? 0}
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle Pill (Sun / Moon) — visible on mobile & desktop */}
            {mounted && (
              <div
                className="flex items-center rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] p-0.5 shrink-0"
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
                      ? "bg-white text-[#FF4F17] shadow-xs"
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
                      ? "bg-[#3B82F6]/20 text-[#60A5FA] shadow-xs"
                      : "text-[#4F5D78] hover:text-[#0B1220]"
                  )}
                >
                  <Moon className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Switch to User App Link */}
            <Link
              href="/dashboard"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#EAEEF7] dark:bg-[#161D31] border border-[#D8DFEE] dark:border-[#242E47] text-[#0B1220] dark:text-[#F1F5FF] hover:border-[#1D4ED8]/40 dark:hover:border-[#3B82F6]/40 text-xs font-medium transition-colors"
              title="Go to User App"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" />
              <span>My App</span>
            </Link>

            {/* User Profile Card */}
            <div className="flex items-center gap-2 pl-1.5 sm:pl-2 border-l border-[#D8DFEE] dark:border-[#242E47]">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="md:pointer-events-none shrink-0"
                title="Open Menu"
              >
                <div className="h-8 w-8 rounded-lg bg-[#1D4ED8] dark:bg-[#3B82F6] flex items-center justify-center text-white dark:text-[#070A12] text-xs font-bold font-display shrink-0">
                  {getUserInitials(user.name, user.email)}
                </div>
              </button>
              <div className="hidden lg:flex flex-col">
                <span className="text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] leading-tight truncate max-w-[120px]">
                  {user.name || "Admin"}
                </span>
                <span className="text-[10px] text-[#FF4F17] dark:text-[#FF6B3D] font-bold uppercase tracking-wider">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="hidden sm:flex p-1.5 rounded-lg text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#DC2626] dark:hover:text-[#EF4444] hover:bg-[#DC2626]/10 transition-colors"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* ── MAIN BODY CONTAINER ───────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* ARCHITECTURAL MIDNIGHT COMMAND SIDEBAR (always #0B1220 in light & dark mode) */}
        <aside
          className={cn(
            "hidden md:flex flex-col border-r border-[#1E2A44] bg-[#0B1220] text-[#CBD5E1] transition-all duration-300 z-20 shrink-0",
            sidebarCollapsed ? "w-18" : "w-60"
          )}
        >
          {/* Sidebar Toggle & Header */}
          <div className="h-11 flex items-center justify-between px-4 border-b border-[#1E2A44]">
            {!sidebarCollapsed && (
              <span className="font-display text-[10px] font-bold text-[#8F9EBC] uppercase tracking-widest">
                Command
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-[#8F9EBC] hover:text-[#F1F5FF] p-1 rounded-lg hover:bg-[#162038] transition-colors ml-auto"
              title={sidebarCollapsed ? "Show menu" : "Hide menu"}
            >
              <ChevronRight
                className={cn("h-4 w-4 transition-transform duration-200", !sidebarCollapsed && "rotate-180")}
              />
            </button>
          </div>

          {/* Navigation Groups */}
          <div className="flex-1 overflow-y-auto px-2.5 py-3.5 space-y-5 scrollbar-thin">
            {NAV_GROUPS.map((group) => {
              const items = group.items.filter((item) => {
                if (!allowedNavHrefs) return true;
                return allowedNavHrefs.includes(item.href);
              });
              if (items.length === 0) return null;

              return (
                <div key={group.title} className="space-y-1">
                  {!sidebarCollapsed && (
                    <div className="px-2.5 font-display text-[10px] font-bold tracking-widest text-[#64748B] uppercase">
                      {group.title}
                    </div>
                  )}
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const isActive =
                        item.href === "/admin"
                          ? pathname === "/admin"
                          : pathname.startsWith(item.href);
                      const badge = item.badgeKey ? badges[item.badgeKey] : undefined;
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          title={sidebarCollapsed ? item.label : undefined}
                          className={cn(
                            "relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors group",
                            isActive
                              ? "bg-[#1D4ED8]/25 text-[#F1F5FF] font-semibold"
                              : "text-[#94A3B8] hover:text-[#F1F5FF] hover:bg-[#162038]"
                          )}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#FF4F17]" />
                          )}
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0 transition-colors",
                              isActive
                                ? "text-[#60A5FA]"
                                : "text-[#64748B] group-hover:text-[#CBD5E1]"
                            )}
                          />

                          {!sidebarCollapsed && (
                            <span className="truncate flex-1">{item.label}</span>
                          )}

                          {badge && badge.count > 0 && (
                            <span
                              className={cn(
                                "flex items-center justify-center rounded-full text-[10px] font-mono tabular-nums font-bold h-4 min-w-[18px] px-1 text-white",
                                sidebarCollapsed
                                  ? "absolute top-1 right-1 h-3 min-w-[12px] text-[8px]"
                                  : "",
                                badge.variant === "danger"
                                  ? "bg-[#EF4444]"
                                  : badge.variant === "warning"
                                  ? "bg-[#FF4F17]"
                                  : "bg-[#1D4ED8]"
                              )}
                            >
                              {badge.count > 99 ? "99+" : badge.count}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sidebar Footer */}
          <div className="p-3 border-t border-[#1E2A44] bg-[#070C17]">
            {!sidebarCollapsed && (
              <div className="flex items-center justify-between px-1 text-[10px] text-[#8F9EBC]">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF4F17]" />
                  <span className="font-display font-semibold text-[#CBD5E1]">DataPlazaGH</span>
                </div>
                <span className="font-mono tabular-nums text-[#64748B]">v2.0</span>
              </div>
            )}
          </div>
        </aside>

        {/* MAIN BODY AREA */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto overflow-x-hidden w-full max-w-full">
          {/* PAGE CONTENT */}
          <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6 flex flex-col justify-between overflow-x-hidden">
            <div className="space-y-6">
              {children}
            </div>

            {/* Global Bottom Footer */}
            <footer className="mt-10 border-t border-[#D8DFEE] dark:border-[#242E47] pt-4 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <span>DataPlazaGH Admin © {new Date().getFullYear()} · All Rights Reserved</span>
                  <span>·</span>
                  <Link href="/terms" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#3B82F6] transition-colors">
                    Terms
                  </Link>
                  <span>·</span>
                  <Link href="/refund-policy" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#3B82F6] transition-colors">
                    Refunds
                  </Link>
                  <span>·</span>
                  <Link href="/privacy" target="_blank" className="hover:text-[#1D4ED8] dark:hover:text-[#3B82F6] transition-colors">
                    Privacy
                  </Link>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6]" />
                  <span>DataPlazaGH Team</span>
                </div>
              </div>
            </footer>
          </main>
        </div>
      </div>

      {/* MOBILE DRAWER (Midnight Command Shell #0B1220) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex flex-col w-4/5 max-w-xs bg-[#0B1220] border-r border-[#1E2A44] text-[#CBD5E1] p-4 space-y-4 z-10 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E2A44]">
              <div className="flex items-center gap-2">
                <BrandLogo size="sm" variant="dark" showTagline={true} href="/admin" />
                <span className="font-display text-[10px] font-bold uppercase text-[#FF6B3D] tracking-widest px-2 py-0.5 rounded-md bg-[#FF4F17]/15 border border-[#FF4F17]/35">
                  ADMIN
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#8F9EBC] hover:text-[#F1F5FF] p-1 rounded-lg hover:bg-[#162038]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.title} className="space-y-1">
                  <div className="font-display text-[10px] font-bold text-[#64748B] uppercase tracking-widest px-2">
                    {group.title}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const isActive =
                        item.href === "/admin"
                          ? pathname === "/admin"
                          : pathname.startsWith(item.href);
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                            isActive
                              ? "bg-[#1D4ED8]/25 text-[#F1F5FF] font-semibold"
                              : "text-[#94A3B8] hover:text-[#F1F5FF] hover:bg-[#162038]"
                          )}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#FF4F17]" />
                          )}
                          <Icon className={cn("h-4 w-4", isActive ? "text-[#60A5FA]" : "text-[#64748B]")} />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#1E2A44] space-y-2">
              <a
                href="/api/auth/force-logout"
                className="flex items-center justify-center gap-2 w-full rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-400 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </a>
              <Link
                href="/dashboard"
                className="flex items-center justify-center gap-2 w-full rounded-lg bg-[#162038] border border-[#1E2A44] px-3 py-2 text-xs font-semibold text-[#F1F5FF] hover:bg-[#1E2A44] transition"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>My App</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Manual Credit Dialog */}
      {creditDialogOpen && (
        <ManualCreditDialog
          open={creditDialogOpen}
          user={null}
          onClose={() => setCreditDialogOpen(false)}
          onCredited={() => {
            setCreditDialogOpen(false);
            toast("Money added", "success");
            router.refresh();
          }}
        />
      )}

      {/* Floating System Support Chat Bubble */}
      <SystemChatWidget user={user} />
    </div>
  );
}
