"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Lock,
  LogOut,
  Signal,
  Wallet,
  Plus,
  Menu,
  X,
  Send,
  ClipboardList,
  LayoutDashboard,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { useToast } from "@/components/toast";
import {
  ThemeToggle,
  AppSidebarNav,
  adminNav,
  userNav,
  resolveNavIcon,
  useNavBadges,
  isActive,
  type NavItem,
  type ExtraNavItem,
} from "@/components/app-nav";
import { formatGHS, type AuthUser } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SystemChatWidget } from "@/components/chat/system-chat-widget";
import { UserWalkthrough, TourLauncherButton } from "@/components/onboarding/user-walkthrough";
import { NotificationCenter } from "@/components/notifications/notification-center";

/** Seconds elapsed since the last user interaction (mouse, key, scroll, touch). */
function useIdleSeconds() {
  const [idle, setIdle] = React.useState(0);
  React.useEffect(() => {
    let last = Date.now();
    const bump = () => {
      last = Date.now();
    };
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const timer = window.setInterval(
      () => setIdle(Math.floor((Date.now() - last) / 1000)),
      1000
    );
    return () => {
      events.forEach((e) => window.removeEventListener(e, bump));
      window.clearInterval(timer);
    };
  }, []);
  return idle;
}

function IdleIndicator({ idle }: { idle: number }) {
  const active = idle < 5;
  return (
    <div
      className="hidden h-7 shrink-0 items-center gap-1.5 rounded-lg bg-[#EAEEF7] px-2.5 text-[11px] font-semibold text-[#4F5D78] md:flex dark:bg-[#161D31] dark:text-[#8F9EBC]"
      title={active ? "You are active" : `Idle for ~${idle}s`}
    >
      <Signal
        className={cn(
          "h-3.5 w-3.5",
          active ? "text-[#1D4ED8] dark:text-[#3B82F6]" : "text-[#4F5D78] dark:text-[#8F9EBC]"
        )}
      />
      {active ? "Active" : `Idle ~${idle}s`}
    </div>
  );
}

/** Global announcement banner */
function AnnouncementBar({ text }: { text: string }) {
  return (
    <div
      className="banner-container relative z-30 overflow-hidden bg-gradient-to-r from-[#0B1220] via-[#1D4ED8] to-[#0B1220] py-2 border-b border-[#1E2A44]"
      role="region"
      aria-label="Site Notice"
    >
      <div className="relative flex w-full overflow-hidden">
        <div className="animate-banner-slide py-0.5 text-xs sm:text-sm font-bold tracking-wide text-white">
          <span className="inline-flex items-center gap-2 px-6">
            <span className="rounded-md bg-[#FF4F17] px-2 py-0.5 text-[10px] uppercase tracking-wider font-extrabold text-white">
              Notice
            </span>
            <span>{text}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function Avatar({ user, className }: { user: AuthUser; className?: string }) {
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-[#0B1220] dark:bg-[#3B82F6] text-[10px] font-display font-bold text-white",
        className
      )}
    >
      {initials}
    </span>
  );
}

function RoleBadge({ role, className }: { role: string; className?: string }) {
  const label = role.charAt(0) + role.slice(1).toLowerCase();
  return (
    <span
      className={cn(
        "shrink-0 rounded-md bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1D4ED8] dark:text-[#60A5FA]",
        className
      )}
    >
      {label}
    </span>
  );
}

export function AppShell({
  user,
  children,
  admin,
  announcement,
  extraNavItems,
  supportWhatsapp,
  supportPhone,
  supportTelegram,
  supportEmail,
  footerText,
  allowedNavHrefs,
}: {
  user: AuthUser;
  children: React.ReactNode;
  admin?: boolean;
  announcement?: string | null;
  extraNavItems?: ExtraNavItem[];
  supportWhatsapp?: string;
  supportPhone?: string;
  supportTelegram?: string;
  supportEmail?: string;
  footerText?: string;
  allowedNavHrefs?: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const idle = useIdleSeconds();

  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);
  const [balance, setBalance] = React.useState<number>(user.balance ?? 0);

  React.useEffect(() => {
    setMobileDrawerOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen]);

  const resolvedExtras: NavItem[] = (extraNavItems ?? []).map((item) => ({
    ...item,
    icon: resolveNavIcon(item.icon),
  }));

  let userItems: NavItem[] = [];
  if (!admin) {
    const buyNow = userNav.find((i) => i.href === "/dashboard/buy-now");
    const bulkOrder = userNav.find((i) => i.href === "/dashboard/send");
    const sentOrders = userNav.find((i) => i.href === "/dashboard/orders");
    const notReceived = userNav.find((i) => i.href === "/dashboard/not-received");
    const billing = userNav.find((i) => i.href === "/dashboard/billing");
    const mtn = userNav.find((i) => i.href === "/dashboard/mtn-verification");
    const api = userNav.find((i) => i.href === "/dashboard/api");
    const others = userNav.filter(
      (i) =>
        ![
          "/dashboard/buy-now",
          "/dashboard/send",
          "/dashboard/orders",
          "/dashboard/not-received",
          "/dashboard/billing",
          "/dashboard/mtn-verification",
          "/dashboard/api",
        ].includes(i.href)
    );

    userItems = [
      buyNow,
      bulkOrder,
      sentOrders,
      notReceived,
      billing,
      ...resolvedExtras,
      mtn,
      api,
      ...others,
    ].filter(Boolean) as NavItem[];
  }

  React.useEffect(() => {
    setBalance(user.balance ?? 0);
  }, [user.balance]);

  React.useEffect(() => {
    let isMounted = true;
    const refreshBalance = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.user && typeof data.user.balance === "number") {
            setBalance(data.user.balance);
          }
        }
      } catch {}
    };

    refreshBalance();

    const handleCustomUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ balance?: number }>;
      if (customEvent.detail && typeof customEvent.detail.balance === "number") {
        setBalance(customEvent.detail.balance);
      } else {
        refreshBalance();
      }
    };

    window.addEventListener("balance-update", handleCustomUpdate);
    window.addEventListener("focus", refreshBalance);

    return () => {
      isMounted = false;
      window.removeEventListener("balance-update", handleCustomUpdate);
      window.removeEventListener("focus", refreshBalance);
    };
  }, [pathname]);

  let adminItems = adminNav;
  if (admin && user.role === "SECRETARY" && allowedNavHrefs && allowedNavHrefs.length > 0) {
    adminItems = adminNav.filter((i) => allowedNavHrefs.includes(i.href) || i.href === "/admin");
  }
  const isSecretaryRestricted = Boolean(
    admin &&
      user.role === "SECRETARY" &&
      allowedNavHrefs &&
      allowedNavHrefs.length > 0 &&
      pathname !== "/admin" &&
      !allowedNavHrefs.some((h) => pathname === h || pathname.startsWith(`${h}/`))
  );

  const items: NavItem[] = admin ? adminItems : userItems;
  const badges = useNavBadges(admin);

  const onLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast("Signed out", "info");
    router.push("/login");
    router.refresh();
  };

  const isStaffRole = user.role === "ADMIN" || user.role === "MANAGER" || user.role === "SECRETARY";

  return (
    <div className="min-h-screen bg-[#F4F6FB] dark:bg-[#070A12] text-[#0B1220] dark:text-[#F1F5FF] flex flex-col selection:bg-[#1D4ED8] selection:text-white">
      {/* Top 2px Cobalt-to-Coral accent stripe */}
      <div className="sticky top-0 z-40">
        <div className="h-[2px] w-full bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#FF4F17]" />
        {announcement && <AnnouncementBar text={announcement} />}

        {/* Top Bar Header */}
        <header className="border-b border-[#D8DFEE] bg-[#FFFFFF]/95 backdrop-blur-2xl dark:border-[#242E47] dark:bg-[#0E1320]/95">
          <div className="mx-auto flex h-14 w-full max-w-[1536px] items-center justify-between px-3 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Mobile Drawer Trigger Button */}
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8DFEE] bg-[#FFFFFF] text-[#0B1220] hover:bg-[#EAEEF7] dark:border-[#242E47] dark:bg-[#161D31] dark:text-[#F1F5FF] lg:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>

              <BrandLogo href={admin ? "/admin" : "/dashboard/buy-now"} size="sm" />

              <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#D8DFEE] dark:border-[#242E47]">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#1D4ED8]/20 bg-[#1D4ED8]/10 px-2.5 py-1 text-[10px] font-bold tracking-tight text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4F17] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4F17]" />
                  </span>
                  Fast Delivery · Online
                </span>
              </div>

              <IdleIndicator idle={idle} />
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Compact Balance */}
              {!admin && (
                <Link
                  href="/dashboard/billing"
                  className="flex sm:hidden items-center gap-1.5 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] px-2.5 py-1 text-xs font-bold text-[#0B1220] dark:text-[#F1F5FF] shrink-0 whitespace-nowrap"
                  title="My Money"
                >
                  <div className="flex h-4 w-4 items-center justify-center rounded bg-[#1D4ED8]/15 dark:bg-[#3B82F6]/20 text-[#1D4ED8] dark:text-[#60A5FA]">
                    <Wallet className="h-2.5 w-2.5" />
                  </div>
                  <span className="font-mono tabular-nums">{formatGHS(balance)}</span>
                </Link>
              )}

              {/* Desktop Available Balance & + Top Up (User Dashboard) */}
              {!admin && (
                <div className="hidden sm:flex items-center gap-1 rounded-lg border border-[#D8DFEE] bg-[#EAEEF7] p-1 text-xs dark:border-[#242E47] dark:bg-[#161D31]">
                  <Link
                    href="/dashboard/billing"
                    className="flex items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-1 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                    title="My Money"
                  >
                    <div className="flex h-5 w-5 items-center justify-center rounded-md bg-[#1D4ED8]/15 dark:bg-[#3B82F6]/20 text-[#1D4ED8] dark:text-[#60A5FA]">
                      <Wallet className="h-3 w-3" />
                    </div>
                    <span className="font-mono font-bold tabular-nums text-[#0B1220] dark:text-[#F1F5FF] text-xs sm:text-sm">
                      {formatGHS(balance)}
                    </span>
                  </Link>
                  <Link
                    href="/dashboard/billing"
                    className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-3 py-1.5 text-[11px] font-bold text-white transition active:scale-95"
                    title="Top Up"
                  >
                    <Plus className="h-3 w-3 stroke-[3]" />
                    <span>Top Up</span>
                  </Link>
                </div>
              )}

              {/* Portal Switcher (My Account <-> Admin) */}
              {isStaffRole && (
                <Link
                  href={admin ? "/dashboard/buy-now" : "/admin"}
                  className="hidden sm:flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#1D4ED8]/30 bg-[#1D4ED8]/10 px-3 text-[11px] font-bold text-[#1D4ED8] transition hover:bg-[#1D4ED8]/20 dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA] dark:hover:bg-[#3B82F6]/25"
                  title={admin ? "Go to User View" : "Go to Admin"}
                >
                  <span>{admin ? "User View" : "Admin"}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              )}

              {/* Notification Center */}
              <NotificationCenter
                user={user}
                admin={admin}
                announcement={announcement}
              />

              <div className="hidden sm:flex items-center gap-1.5">
                <ThemeToggle />
                {!admin && <TourLauncherButton />}
              </div>

              {/* User Profile Pill & Log Out */}
              <div className="hidden sm:flex items-center gap-2 rounded-lg border border-[#D8DFEE] bg-[#EAEEF7] p-1 dark:border-[#242E47] dark:bg-[#161D31]">
                <Link
                  href={admin ? "/admin/settings" : "/dashboard/profile"}
                  title={admin ? "Settings" : "My Profile"}
                  className="flex items-center gap-2 pl-1 pr-2 py-0.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <Avatar user={user} className="h-6 w-6" />
                  <span className="max-w-[120px] truncate text-xs font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                    {user.name}
                  </span>
                  <RoleBadge role={user.role} />
                </Link>

                <button
                  onClick={onLogout}
                  title="Log out"
                  aria-label="Log out"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#4F5D78] hover:bg-red-50 hover:text-red-600 dark:text-[#8F9EBC] dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* Main Workspace Layout with Architectural Midnight Sidebar Rail */}
      <div className="mx-auto flex w-full max-w-[1536px] flex-1">
        {/* Desktop Left Sidebar Rail (#0B1220) */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[#1E2A44] bg-[#0B1220] px-4 py-5 sticky top-[58px] h-[calc(100vh-58px)] overflow-y-auto no-scrollbar justify-between text-[#94A3B8]">
          <div className="space-y-6">
            {/* Quick Portal Switcher Tile */}
            {isStaffRole && (
              <div className="rounded-xl border border-[#1E2A44] bg-[#111A2E] p-3">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[#8F9EBC]">Current View</span>
                  <span className="rounded-md bg-[#3B82F6]/20 px-2 py-0.5 text-[9px] font-bold uppercase text-[#60A5FA]">
                    {admin ? "Admin" : "User"}
                  </span>
                </div>
                <Link
                  href={admin ? "/dashboard/buy-now" : "/admin"}
                  className="mt-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] px-3 py-1.5 text-xs font-bold text-white transition-colors"
                >
                  <span>Switch to {admin ? "User View" : "Admin"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            {/* Categorized Navigation */}
            <AppSidebarNav items={items} admin={admin} tone="midnight" />
          </div>

          {/* Sidebar Footer Support Card */}
          <div className="pt-6 border-t border-[#1E2A44] space-y-2 text-[11px] text-[#8F9EBC]">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-white">DataPlaza</span>
              <span className="text-[10px] text-[#FF6B3D] font-bold font-mono">v3.0</span>
            </div>
            {supportPhone && <p className="truncate text-[#94A3B8]">📞 {supportPhone}</p>}
            {supportTelegram && <p className="truncate text-[#94A3B8]">✈️ {supportTelegram}</p>}
            <div className="pt-2 border-t border-[#1E2A44]/80">
              <span className="inline-flex items-center gap-1 text-[10px] text-[#64748B]">
                <span>Powered by</span>
                <span className="font-semibold text-white">DataPlaza</span>
              </span>
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 pb-28 sm:pb-20 flex flex-col justify-between">
          <div>
            {isSecretaryRestricted ? (
              <div className="mx-auto my-16 max-w-md rounded-xl border border-[#FF4F17]/30 bg-[#FF4F17]/10 p-8 text-center dark:border-[#FF6B3D]/25 dark:bg-[#FF6B3D]/10">
                <Lock className="mx-auto h-10 w-10 text-[#FF4F17] dark:text-[#FF6B3D]" />
                <h2 className="mt-3 text-base font-bold text-[#9A3412] dark:text-[#FF8559]">
                  No Access
                </h2>
                <p className="mt-1 text-xs text-[#9A3412]/90 dark:text-[#FF8559]/90">
                  You don&apos;t have permission to view this page. Ask an admin if you need access.
                </p>
                <Link
                  href="/admin"
                  className="mt-5 inline-flex items-center rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-4 py-2 text-xs font-semibold text-white transition"
                >
                  Back to Admin Home
                </Link>
              </div>
            ) : (
              children
            )}
          </div>

          {/* Desktop/Tablet Global Bottom Footer */}
          <footer className="mt-12 border-t border-[#D8DFEE] dark:border-[#242E47] pt-5 text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl mx-auto">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <p>{footerText || "DataPlaza © 2026 · All Rights Reserved"}</p>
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
              <span className="inline-flex items-center gap-1.5 text-[#4F5D78] dark:text-[#8F9EBC] font-medium">
                <span>Powered by</span>
                <span className="font-bold text-[#0B1220] dark:text-[#F1F5FF]">DataPlaza</span>
              </span>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile Off-Canvas Slide Drawer (Midnight Ink) */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#070A12]/70 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />

          <div className="fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-[#0B1220] flex flex-col justify-between p-5 overflow-y-auto border-r border-[#1E2A44] animate-in slide-in-from-left duration-200 text-[#94A3B8]">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#FF4F17]" />
            <div className="space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[#1E2A44] pb-4 pt-1">
                <BrandLogo href={admin ? "/admin" : "/dashboard/buy-now"} size="sm" variant="dark" />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-[#8F9EBC] hover:bg-white/[0.06] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* User Profile Card */}
              <div className="rounded-xl border border-[#1E2A44] bg-[#111A2E] p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Avatar user={user} className="h-8 w-8 bg-[#1D4ED8]" />
                    <div className="min-w-0">
                      <p className="font-bold text-xs truncate text-white">{user.name}</p>
                      <RoleBadge role={user.role} className="bg-[#3B82F6]/20 text-[#60A5FA]" />
                    </div>
                  </div>
                  <ThemeToggle />
                </div>

                {!admin && (
                  <div className="flex items-center justify-between border-t border-[#1E2A44] pt-2.5">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#8F9EBC]">My Balance</span>
                      <p className="text-sm font-black font-mono text-white tabular-nums">
                        {formatGHS(balance)}
                      </p>
                    </div>
                    <Link
                      href="/dashboard/billing"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      + Top Up
                    </Link>
                  </div>
                )}
              </div>

              {/* Portal Switcher Pill (if staff) */}
              {isStaffRole && (
                <Link
                  href={admin ? "/dashboard/buy-now" : "/admin"}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center justify-between rounded-lg border border-[#3B82F6]/30 bg-[#1D4ED8]/20 px-3 py-2 text-xs font-bold text-[#60A5FA]"
                >
                  <span>Switch to {admin ? "User View" : "Admin"}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}

              {/* Categorized Links */}
              <AppSidebarNav items={items} admin={admin} tone="midnight" onNavigate={() => setMobileDrawerOpen(false)} />
            </div>

            {/* Drawer Signout Button & Branding */}
            <div className="pt-4 border-t border-[#1E2A44] mt-6 space-y-3">
              <button
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/25 bg-red-500/10 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/20 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Log Out
              </button>
              <div className="text-center">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                  <span>Powered by</span>
                  <span className="font-semibold text-white">DataPlaza</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick Action Navigation Dock */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#FFFFFF]/95 border-t border-[#D8DFEE] px-4 py-2 backdrop-blur-xl dark:bg-[#0E1320]/95 dark:border-[#242E47] lg:hidden">
        <div className="flex items-center justify-around">
          <Link
            href={admin ? "/admin" : "/dashboard/buy-now"}
            className={cn(
              "relative flex flex-col items-center gap-1 py-1 text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]",
              isActive(pathname, admin ? "/admin" : "/dashboard/buy-now") && "text-[#1D4ED8] dark:text-[#60A5FA] font-bold"
            )}
          >
            {admin ? <LayoutDashboard className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
            <span className="text-[10px]">{admin ? "Home" : "Buy Data"}</span>
          </Link>

          {!admin && (
            <Link
              href="/dashboard/send"
              className={cn(
                "flex flex-col items-center gap-1 py-1 text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]",
                isActive(pathname, "/dashboard/send") && "text-[#1D4ED8] dark:text-[#60A5FA] font-bold"
              )}
            >
              <Send className="h-4 w-4" />
              <span className="text-[10px]">Send Many</span>
            </Link>
          )}

          <Link
            href={admin ? "/admin/orders" : "/dashboard/orders"}
            className={cn(
              "flex flex-col items-center gap-1 py-1 text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] relative",
              isActive(pathname, admin ? "/admin/orders" : "/dashboard/orders") && "text-[#1D4ED8] dark:text-[#60A5FA] font-bold"
            )}
          >
            <ClipboardList className="h-4 w-4" />
            <span className="text-[10px]">Orders</span>
            {badges[admin ? "/admin/orders" : "/dashboard/orders"]?.count > 0 && (
              <span className="absolute top-0 right-2 h-2 w-2 rounded-full bg-[#FF4F17]" />
            )}
          </Link>

          <Link
            href={admin ? "/admin/wallets" : "/dashboard/billing"}
            className={cn(
              "flex flex-col items-center gap-1 py-1 text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]",
              isActive(pathname, admin ? "/admin/wallets" : "/dashboard/billing") && "text-[#1D4ED8] dark:text-[#60A5FA] font-bold"
            )}
          >
            <Wallet className="h-4 w-4" />
            <span className="text-[10px]">{admin ? "Wallets" : "My Money"}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex flex-col items-center gap-1 py-1 text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]"
          >
            <Menu className="h-4 w-4" />
            <span className="text-[10px]">Menu</span>
          </button>
        </div>
      </div>

      <SystemChatWidget user={user} />
      {!admin && <UserWalkthrough userName={user.name} />}
    </div>
  );
}
