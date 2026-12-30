"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BrandProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  href?: string;
  variant?: "default" | "dark" | "light";
  taglineClassName?: string;
}

/**
 * DataPlaza Geometric Isometric Plaza Mark
 * Crisp layered signal layers inside a sharp architectural diamond square,
 * accented with a bright Signal Coral-Orange node.
 */
export function BrandMark({
  className,
  size = "md",
  variant = "default",
}: {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "default" | "dark" | "light";
}) {
  const sizeMap = {
    xs: "h-6 w-6",
    sm: "h-8 w-8 sm:h-9 sm:w-9",
    md: "h-9 w-9 sm:h-10 sm:w-10",
    lg: "h-11 w-11 sm:h-12 sm:w-12",
    xl: "h-14 w-14 sm:h-16 sm:w-16",
  };

  const sizePixels = {
    xs: 24,
    sm: 34,
    md: 38,
    lg: 46,
    xl: 60,
  };

  const px = sizePixels[size];

  const bgFillClass =
    variant === "dark"
      ? "fill-[#1D4ED8]"
      : variant === "light"
      ? "fill-[#0B1220]"
      : "fill-[#1D4ED8] dark:fill-[#3B82F6]";

  const sparkFillClass =
    variant === "dark"
      ? "fill-[#FF6B3D]"
      : variant === "light"
      ? "fill-[#FF4F17]"
      : "fill-[#FF4F17] dark:fill-[#FF6B3D]";

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center transition-transform hover:scale-105 active:scale-95",
        sizeMap[size],
        className
      )}
      style={{ width: px, height: px, maxWidth: "100%" }}
      aria-label="DataPlaza"
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        width={px}
        height={px}
        style={{ width: px, height: px, maxWidth: "100%" }}
      >
        <rect x="6" y="6" width="88" height="88" rx="18" className={bgFillClass} />
        <polygon points="50,22 76,37 50,52 24,37" fill="#FFFFFF" fillOpacity="0.98" />
        <path
          d="M24 50 L50 65 L76 50"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.72"
        />
        <path
          d="M24 66 L50 81 L76 66"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.45"
        />
        <circle cx="77" cy="23" r="9" className={sparkFillClass} stroke="#0B1220" strokeWidth="3" />
      </svg>
    </div>
  );
}

/**
 * Full Horizontal Brand Logo (DataPlaza Mark + "DataPlaza" + "Ghana Data Hub")
 */
export function BrandLogo({
  className,
  size = "md",
  showTagline = true,
  href,
  variant = "default",
  taglineClassName,
}: BrandProps) {
  const textSize =
    size === "xl"
      ? "text-2xl sm:text-3xl"
      : size === "lg"
      ? "text-xl sm:text-2xl"
      : size === "md"
      ? "text-lg sm:text-xl"
      : size === "xs"
      ? "text-xs sm:text-sm"
      : "text-lg sm:text-xl";

  const taglineSize =
    size === "xl"
      ? "text-[11px]"
      : size === "lg"
      ? "text-[10px]"
      : size === "md"
      ? "text-[9.5px]"
      : size === "xs"
      ? "text-[7px]"
      : "text-[8px] sm:text-[9px]";

  const primaryWordClass =
    variant === "dark"
      ? "text-[#F1F5FF]"
      : variant === "light"
      ? "text-[#0B1220]"
      : "text-[#0B1220] dark:text-[#F1F5FF]";

  const accentWordClass =
    variant === "dark"
      ? "text-[#60A5FA]"
      : variant === "light"
      ? "text-[#1D4ED8]"
      : "text-[#1D4ED8] dark:text-[#3B82F6]";

  const taglineColorClass =
    variant === "dark"
      ? "text-[#8F9EBC]"
      : variant === "light"
      ? "text-[#4F5D78]"
      : "text-[#4F5D78] dark:text-[#8F9EBC]";

  const content = (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 select-none",
        className
      )}
    >
      <BrandMark size={size} variant={variant} />
      <div className="flex flex-col justify-center min-w-0">
        <div className="flex items-center leading-none">
          <span className={cn("font-display font-extrabold tracking-tight", primaryWordClass, textSize)}>
            Data
          </span>
          <span className={cn("font-display font-extrabold tracking-tight", accentWordClass, textSize)}>
            Plaza
          </span>
        </div>
        {showTagline && (
          <span
            className={cn(
              "mt-0.5 font-semibold tracking-wide block truncate max-w-[140px] xs:max-w-[170px] sm:max-w-none leading-none",
              taglineColorClass,
              taglineSize,
              taglineClassName
            )}
          >
            Ghana Data Hub
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex transition-transform hover:scale-[1.01] active:scale-[0.99]">
        {content}
      </Link>
    );
  }

  return content;
}
