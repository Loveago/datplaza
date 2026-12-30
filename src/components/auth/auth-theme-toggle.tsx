"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

export function AuthThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-lg border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320]" />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8DFEE] bg-[#FFFFFF] text-[#4F5D78] transition-colors hover:border-[#1D4ED8]/40 hover:text-[#0B1220] dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#8F9EBC] dark:hover:border-[#3B82F6]/40 dark:hover:text-[#F1F5FF] cursor-pointer"
    >
      {isDark ? (
        <Moon className="h-4 w-4 text-[#60A5FA]" />
      ) : (
        <Sun className="h-4 w-4 text-[#FF4F17]" />
      )}
    </button>
  );
}
