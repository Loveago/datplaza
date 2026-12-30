import { BrandLogo } from "@/components/brand-logo";
import { Wrench } from "lucide-react";

export default function MaintenancePage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0B1220] bg-grid-pattern p-6 text-center text-[#F1F5FF] selection:bg-[#1D4ED8] selection:text-white overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 18%, rgba(29, 78, 216, 0.25), transparent 45%), radial-gradient(circle at 20% 82%, rgba(255, 79, 23, 0.14), transparent 45%)",
        }}
      />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-[#1E2A44] bg-[#0E1320]/95 p-8 space-y-6 shadow-xl">
        <div className="flex justify-center">
          <BrandLogo size="md" variant="dark" showTagline={true} />
        </div>

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-[#3B82F6]/30 bg-[#1D4ED8]/20 text-[#60A5FA]">
          <Wrench className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#F1F5FF]">
            We&apos;ll be right back
          </h1>
          <p className="text-sm text-[#8F9EBC] leading-relaxed">
            DataPlaza is getting a quick update right now. Please check back in a
            few minutes.
          </p>
        </div>

        <div className="pt-3 border-t border-[#1E2A44] flex items-center justify-center gap-2 text-xs text-[#8F9EBC]">
          <span className="h-2 w-2 rounded-full bg-[#FF4F17]" />
          <span>DataPlaza Support</span>
        </div>
      </div>
    </div>
  );
}
