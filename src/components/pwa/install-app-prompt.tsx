"use client";

import * as React from "react";
import { Download, Share, PlusSquare, Smartphone, X, CheckCircle2, Monitor } from "lucide-react";
import { BrandMark } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PlatformKind = "ios" | "android" | "desktop";

function detectPlatform(): PlatformKind {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

function isRunningStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

/** Registers the DataPlazaGH service worker once on mount. */
export function PwaServiceWorkerRegister() {
  React.useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Silently ignore SW registration errors in unsupported contexts
    });
  }, []);
  return null;
}

function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = React.useState(false);
  const [platform, setPlatform] = React.useState<PlatformKind>("desktop");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    setPlatform(detectPlatform());
    if (isRunningStandalone()) {
      setInstalled(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const triggerInstall = React.useCallback(async (): Promise<"accepted" | "dismissed" | "guide"> => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      return choice.outcome;
    }
    return "guide";
  }, [deferredPrompt]);

  return {
    mounted,
    platform,
    installed,
    canNativePrompt: Boolean(deferredPrompt),
    triggerInstall,
  };
}

function InstallGuideModal({
  open,
  onClose,
  platform,
}: {
  open: boolean;
  onClose: () => void;
  platform: PlatformKind;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#070A12]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Install DataPlazaGH App"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-xl border border-[#242E47] bg-[#0B1220] text-[#F1F5FF] p-5 sm:p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandMark size="md" variant="dark" />
            <div>
              <h3 className="font-display text-base font-bold text-white leading-tight">
                Install DataPlazaGH App
              </h3>
              <p className="text-xs text-[#8F9EBC] mt-0.5">
                Add to your home screen for fast 1-tap access
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-[#8F9EBC] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {platform === "ios" ? (
          <div className="space-y-3 rounded-xl border border-[#242E47] bg-[#0E1320] p-4">
            <p className="text-xs font-semibold text-[#FF6B3D]">
              On iPhone / iPad (Safari):
            </p>
            <div className="flex items-start gap-3 text-xs text-[#E2E8F5]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1D4ED8] text-white font-mono text-[11px] font-bold">
                1
              </span>
              <p className="pt-0.5 leading-relaxed">
                Tap the <strong className="inline-flex items-center gap-1 text-white"><Share className="h-3.5 w-3.5 text-[#60A5FA]" /> Share</strong> button at the bottom of Safari.
              </p>
            </div>
            <div className="flex items-start gap-3 text-xs text-[#E2E8F5]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1D4ED8] text-white font-mono text-[11px] font-bold">
                2
              </span>
              <p className="pt-0.5 leading-relaxed">
                Scroll down and tap <strong className="inline-flex items-center gap-1 text-white"><PlusSquare className="h-3.5 w-3.5 text-[#60A5FA]" /> Add to Home Screen</strong>, then tap <strong className="text-white">Add</strong>.
              </p>
            </div>
          </div>
        ) : platform === "android" ? (
          <div className="space-y-3 rounded-xl border border-[#242E47] bg-[#0E1320] p-4">
            <p className="text-xs font-semibold text-[#FF6B3D]">
              On Android (Chrome / Edge):
            </p>
            <div className="flex items-start gap-3 text-xs text-[#E2E8F5]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1D4ED8] text-white font-mono text-[11px] font-bold">
                1
              </span>
              <p className="pt-0.5 leading-relaxed">
                Tap the browser menu (<strong className="text-white">⋮</strong>) in the top-right corner.
              </p>
            </div>
            <div className="flex items-start gap-3 text-xs text-[#E2E8F5]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1D4ED8] text-white font-mono text-[11px] font-bold">
                2
              </span>
              <p className="pt-0.5 leading-relaxed">
                Tap <strong className="text-white">Install app</strong> or <strong className="text-white">Add to Home screen</strong>.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-[#242E47] bg-[#0E1320] p-4">
            <p className="text-xs font-semibold text-[#FF6B3D] inline-flex items-center gap-1.5">
              <Monitor className="h-3.5 w-3.5" /> On Desktop (Chrome / Edge / Brave):
            </p>
            <div className="flex items-start gap-3 text-xs text-[#E2E8F5]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1D4ED8] text-white font-mono text-[11px] font-bold">
                1
              </span>
              <p className="pt-0.5 leading-relaxed">
                Click the <strong className="text-white">Install icon</strong> inside the right side of the address bar, or open the browser menu (<strong className="text-white">⋮</strong>).
              </p>
            </div>
            <div className="flex items-start gap-3 text-xs text-[#E2E8F5]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1D4ED8] text-white font-mono text-[11px] font-bold">
                2
              </span>
              <p className="pt-0.5 leading-relaxed">
                Select <strong className="text-white">Install DataPlazaGH</strong> to launch it like a desktop app.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#8F9EBC]">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#3B82F6]" />
            Works on Android, iOS &amp; Desktop
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Header / Hero "Install App" button.
 * Triggers native install prompt on Android/Chrome/Edge, or shows iOS/browser guide modal.
 */
export function InstallAppButton({
  className,
  label = "Install App",
  size = "sm",
}: {
  className?: string;
  label?: string;
  size?: "sm" | "md";
}) {
  const { mounted, installed, platform, triggerInstall } = useInstallPrompt();
  const [guideOpen, setGuideOpen] = React.useState(false);

  if (!mounted || installed) return null;

  const handleClick = async () => {
    const result = await triggerInstall();
    if (result === "guide") {
      setGuideOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#FF4F17]/30 bg-[#FF4F17]/10 text-[#FF4F17] hover:bg-[#FF4F17] hover:text-white dark:border-[#FF6B3D]/40 dark:bg-[#FF6B3D]/15 dark:text-[#FF8559] dark:hover:bg-[#FF6B3D] dark:hover:text-white font-semibold transition-colors cursor-pointer shrink-0",
          size === "sm" ? "h-9 px-2.5 sm:px-3 text-xs" : "h-11 px-5 text-sm",
          className
        )}
      >
        <Download className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        <span>{label}</span>
      </button>

      <InstallGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        platform={platform}
      />
    </>
  );
}

/**
 * Persistent floating Install App popup on the home page.
 * Shows on Android, iOS, and Desktop until installed (collapsible into a small floating pill).
 */
export function InstallAppBanner({ className }: { className?: string } = {}) {
  const { mounted, installed, platform, canNativePrompt, triggerInstall } = useInstallPrompt();
  const [guideOpen, setGuideOpen] = React.useState(false);
  const [minimized, setMinimized] = React.useState(false);

  if (!mounted || installed) return null;

  const handleInstall = async () => {
    const result = await triggerInstall();
    if (result === "guide") {
      setGuideOpen(true);
    }
  };

  if (minimized) {
    return (
      <>
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label="Open Install DataPlazaGH App prompt"
          className={cn(
            "fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-[#242E47] bg-[#0B1220] px-3.5 py-2.5 text-xs font-semibold text-white shadow-xl hover:bg-[#161D31] transition-colors cursor-pointer",
            className
          )}
        >
          <span className="h-2 w-2 rounded-full bg-[#FF4F17] animate-pulse" />
          <Smartphone className="h-3.5 w-3.5 text-[#60A5FA]" />
          <span>Install App</span>
        </button>
        <InstallGuideModal
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          platform={platform}
        />
      </>
    );
  }

  return (
    <>
      <div
        className={cn(
          "fixed inset-x-3 bottom-3 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[370px] z-50 rounded-xl border border-[#242E47] bg-[#0B1220] text-[#F1F5FF] shadow-2xl overflow-hidden",
          className
        )}
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#FF4F17]" />
        <div className="p-4 flex items-start gap-3">
          <BrandMark size="md" variant="dark" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-sm font-bold text-white leading-tight">
                  Get the DataPlazaGH App
                </p>
                <p className="text-[11px] text-[#8F9EBC] mt-0.5 leading-snug">
                  {platform === "ios"
                    ? "Add DataPlazaGH to your iPhone or iPad home screen."
                    : canNativePrompt
                    ? "Install right from your browser — instant access, no app store."
                    : "Save DataPlazaGH to your home screen for fast 1-tap ordering."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Minimize install prompt"
                className="rounded-md p-1 text-[#8F9EBC] hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{platform === "ios" ? "How to Install" : "Install App"}</span>
              </button>
              <button
                type="button"
                onClick={() => setMinimized(true)}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-[#242E47] bg-[#0E1320] hover:bg-[#161D31] px-3 text-xs font-semibold text-[#8F9EBC] hover:text-white transition-colors cursor-pointer"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>

      <InstallGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        platform={platform}
      />
    </>
  );
}
