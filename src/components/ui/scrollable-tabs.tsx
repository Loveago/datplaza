"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ScrollableTabItem<T extends string = string> {
  key: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: number | string;
  badgeCls?: string;
}

export function ScrollableTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className,
  variant = "pill",
}: {
  tabs: ScrollableTabItem<T>[];
  activeTab: T;
  onChange: (key: T) => void;
  className?: string;
  variant?: "pill" | "subtle";
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  const checkScroll = React.useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const canLeft = el.scrollLeft > 6;
    const canRight = el.scrollLeft < el.scrollWidth - el.clientWidth - 6;
    setCanScrollLeft(canLeft);
    setCanScrollRight(canRight);
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    checkScroll();

    const ro = new ResizeObserver(() => checkScroll());
    ro.observe(el);

    return () => ro.disconnect();
  }, [checkScroll, tabs]);

  // Center active tab automatically whenever activeTab changes
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const activeEl = el.querySelector<HTMLElement>('[data-active="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
    // Give animation time to finish before rechecking scroll bounds
    const timer = setTimeout(checkScroll, 350);
    return () => clearTimeout(timer);
  }, [activeTab, checkScroll]);

  // Translate vertical wheel scroll to horizontal scroll when hovering over the bar
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      checkScroll();
    }
  };

  const scroll = (direction: "left" | "right") => {
    const el = containerRef.current;
    if (!el) return;
    const distance = Math.max(180, el.clientWidth * 0.6);
    el.scrollBy({ left: direction === "left" ? -distance : distance, behavior: "smooth" });
    setTimeout(checkScroll, 250);
  };

  return (
    <div className={cn("relative flex w-full min-w-0 max-w-full items-center", className)}>
      {/* Left scroll chevron with gradient fade */}
      {canScrollLeft && (
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 flex items-center pr-4 bg-gradient-to-r from-[#F4F6FB] via-[#F4F6FB]/95 to-transparent dark:from-[#070A12] dark:via-[#070A12]/95 dark:to-transparent">
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Scroll options left"
            className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8DFEE] bg-white text-[#0B1220] shadow-xs transition-all hover:bg-[#EAEEF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] active:scale-90 dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:hover:bg-[#161D31] dark:focus-visible:ring-[#3B82F6]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Horizontal tabs scrollable track */}
      <div
        ref={containerRef}
        onScroll={checkScroll}
        onWheel={onWheel}
        className="no-scrollbar flex w-full min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scroll-smooth py-1.5 px-0.5 touch-pan-x"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              data-active={active}
              onClick={() => onChange(tab.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6] active:scale-95 cursor-pointer",
                active
                  ? "bg-[#1D4ED8] text-white dark:bg-[#3B82F6] dark:text-white font-bold"
                  : variant === "pill"
                  ? "bg-[#EAEEF7] text-[#4F5D78] hover:bg-[#D8DFEE] hover:text-[#0B1220] dark:bg-[#0E1320] dark:border dark:border-[#242E47] dark:text-[#8F9EBC] dark:hover:bg-[#161D31] dark:hover:text-[#F1F5FF]"
                  : "border border-[#D8DFEE] bg-white text-[#4F5D78] hover:border-[#1D4ED8]/50 hover:text-[#0B1220] dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#8F9EBC] dark:hover:border-[#3B82F6]/50 dark:hover:text-[#F1F5FF]"
              )}
            >
              {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "ml-0.5 rounded-md px-1.5 py-0.2 text-[10px] font-bold tabular-nums",
                    tab.badgeCls || (active ? "bg-white/20 text-white font-bold" : "bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]")
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right scroll chevron with gradient fade */}
      {canScrollRight && (
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-20 flex items-center pl-4 bg-gradient-to-l from-[#F4F6FB] via-[#F4F6FB]/95 to-transparent dark:from-[#070A12] dark:via-[#070A12]/95 dark:to-transparent">
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll options right"
            className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8DFEE] bg-white text-[#0B1220] shadow-xs transition-all hover:bg-[#EAEEF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] active:scale-90 dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:hover:bg-[#161D31] dark:focus-visible:ring-[#3B82F6]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

