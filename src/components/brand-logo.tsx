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
 * DataPlazaGH DP Globe Emblem
 * Deep navy shield with bold white DP monogram, metallic gold globe arc,
 * and upward growth arrow — faithful vector adaptation of the admin's logo.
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
  const bgFill = variant === "dark" ? "#111A2E" : "#0B1220";
  const borderStroke = variant === "dark" ? "#D4A437" : "#C99A2E";

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center transition-transform hover:scale-105 active:scale-95",
        sizeMap[size],
        className
      )}
      style={{ width: px, height: px, maxWidth: "100%" }}
      aria-label="DataPlazaGH"
    >
      <svg
        viewBox="0 0 128 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        width={px}
        height={px}
        style={{ width: px, height: px, maxWidth: "100%" }}
      >
        <defs>
          <linearGradient id="dpGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8D878" />
            <stop offset="50%" stopColor="#D9A83B" />
            <stop offset="100%" stopColor="#A97B1E" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="120" height="120" rx="24" fill={bgFill} stroke={borderStroke} strokeWidth="3.5" />
        {/* Stylized Gold Globe */}
        <circle cx="77" cy="43" r="22" fill="url(#dpGold)" opacity="0.22" />
        <circle cx="77" cy="43" r="20" stroke="url(#dpGold)" strokeWidth="2.8" />
        <ellipse cx="77" cy="43" rx="9" ry="20" stroke="url(#dpGold)" strokeWidth="2" opacity="0.85" />
        <path d="M58 43 H96 M61 33 H93 M61 53 H93" stroke="url(#dpGold)" strokeWidth="1.8" opacity="0.8" />
        {/* Swooshing Gold Orbit Arc + Upward Arrow */}
        <path
          d="M22 76 C22 104, 62 110, 100 58"
          stroke="url(#dpGold)"
          strokeWidth="6.5"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M92 54 L107 48 L104 64 Z" fill="url(#dpGold)" />
        {/* Bold White D */}
        <path
          d="M24 38 H43 C59 38 64 48 64 60 C64 72 59 82 43 82 H24 V38 Z M36 48 V72 H43 C50 72 52 67 52 60 C52 53 50 48 43 48 H36 Z"
          fill="#FFFFFF"
          fillRule="evenodd"
        />
        {/* Bold White P overlapping */}
        <path
          d="M58 58 H79 C91 58 97 64 97 73 C97 82 91 88 79 88 H70 V104 H58 V58 Z M70 67 V79 H78 C83 79 85 77 85 73 C85 69 83 67 78 67 H70 Z"
          fill="#FFFFFF"
          fillRule="evenodd"
        />
      </svg>
    </div>
  );
}

/**
 * Full Horizontal Brand Logo (DataPlazaGH DP-Globe Mark + "Data" + "PlazaGH" + Tagline)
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
      : "text-base sm:text-lg";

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
      ? "text-white"
      : variant === "light"
      ? "text-[#0B1220]"
      : "text-[#0B1220] dark:text-white";

  const accentWordClass =
    variant === "dark"
      ? "text-[#E5B84B]"
      : variant === "light"
      ? "text-[#B8860B]"
      : "text-[#B8860B] dark:text-[#E5B84B]";

  const taglineColorClass =
    variant === "dark"
      ? "text-[#9FB0CC]"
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
        <div className="flex items-baseline leading-none">
          <span className={cn("font-display font-extrabold tracking-tight", primaryWordClass, textSize)}>
            DATA
          </span>
          <span className={cn("font-display font-extrabold tracking-tight", accentWordClass, textSize)}>
            PLAZA
          </span>
          <span className={cn("font-display font-bold tracking-tight ml-0.5 text-[0.72em]", accentWordClass)}>
            GH
          </span>
        </div>
        {showTagline && (
          <span
            className={cn(
              "mt-0.5 font-semibold tracking-wide block truncate max-w-[160px] xs:max-w-[190px] sm:max-w-none leading-none",
              taglineColorClass,
              taglineSize,
              taglineClassName
            )}
          >
            #1 Affordable Data Shop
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
