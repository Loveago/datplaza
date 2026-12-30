"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store, Package, Settings, Wallet, MessageSquare, Bell, ShieldBan, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const SUBNAV_ITEMS = [
  { href: "/dashboard/storefront", label: "Home", icon: Store, exact: true },
  { href: "/dashboard/storefront/products", label: "Prices", icon: Package },
  { href: "/dashboard/storefront/notifications", label: "Notices", icon: Bell },
  { href: "/dashboard/storefront/blacklist", label: "Blocked", icon: ShieldBan },
  { href: "/dashboard/storefront/settings", label: "Shop Info", icon: Settings },
  { href: "/dashboard/storefront/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/dashboard/storefront/wallet", label: "Payouts", icon: Wallet },
];

export function StorefrontSubnav() {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  React.useEffect(() => {
    if (!pendingHref) return;
    const timer = setTimeout(() => setPendingHref(null), 8000);
    return () => clearTimeout(timer);
  }, [pendingHref]);

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none rounded-2xl border border-[#D8DFEE] dark:border-[#242E47] bg-white dark:bg-[#0E1320] p-1.5 text-xs font-bold shadow-xs">
      {SUBNAV_ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const isPending = pendingHref === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={(e) => {
              if (active) return;
              if (pendingHref) {
                e.preventDefault();
                return;
              }
              setPendingHref(item.href);
            }}
            className={cn(
              "flex items-center gap-2 rounded-xl px-3.5 sm:px-4 py-2 transition-all whitespace-nowrap text-xs font-bold shrink-0",
              active
                ? "bg-[#1D4ED8] dark:bg-[#3B82F6] text-white dark:text-[#070A12] font-semibold shadow-xs"
                : isPending
                ? "bg-[#EAEEF7] dark:bg-[#161D31] text-[#0B1220] dark:text-[#F1F5FF] opacity-90 animate-pulse border border-[#D8DFEE] dark:border-[#242E47]"
                : "text-[#4F5D78] dark:text-[#8F9EBC] hover:text-[#0B1220] dark:hover:text-[#F1F5FF] hover:bg-[#EAEEF7] dark:hover:bg-[#161D31]"
            )}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8] dark:text-[#3B82F6]" />
            ) : (
              <Icon className={cn("h-4 w-4", active ? "text-white dark:text-[#070A12]" : "text-[#1D4ED8] dark:text-[#3B82F6]")} />
            )}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
