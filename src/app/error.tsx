"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F4F6FB] dark:bg-[#070A12] text-[#0B1220] dark:text-[#F1F5FF] flex flex-col justify-center items-center p-6 selection:bg-[#1D4ED8] selection:text-white">
      <div className="w-full max-w-md rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-8 text-center space-y-6">
        <div className="flex justify-center">
          <BrandLogo size="sm" showTagline={false} />
        </div>

        <div className="h-14 w-14 mx-auto rounded-xl bg-[#FEF3C7] dark:bg-[#F59E0B]/15 border border-[#D97706]/30 dark:border-[#F59E0B]/30 flex items-center justify-center text-[#D97706] dark:text-[#F59E0B]">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
            Something went wrong
          </h2>
          <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC] leading-relaxed">
            {error?.message || "We hit a small snag loading this page. Please try again."}
          </p>
          {error?.digest && (
            <p className="text-[10px] font-mono text-[#4F5D78] dark:text-[#8F9EBC]">
              Error ID: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] px-5 py-2.5 text-xs font-semibold text-white dark:text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#EAEEF7] dark:bg-[#161D31] px-5 py-2.5 text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF] hover:bg-[#D8DFEE] dark:hover:bg-[#242E47] transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Go to Log In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
