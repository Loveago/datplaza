"use client";

import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPasswordSchema } from "@/lib/validation";
import { AuthShell, AuthFooterLink } from "@/components/auth/auth-shell";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import { Lock, ArrowRight, Eye, EyeOff } from "lucide-react";

function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "" },
  });

  const onSubmit = async (data: z.infer<typeof resetPasswordSchema>) => {
    setServerError(null);
    setConfirmError(null);
    if (data.password !== confirmPassword) {
      setConfirmError("Passwords do not match");
      return;
    }
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password: data.password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setServerError(json.error ?? "Reset failed");
      return;
    }
    toast("Password reset. Please sign in.", "success");
    router.push("/login");
  };

  if (!token) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
        Invalid or missing reset token.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
          {serverError}
        </div>
      )}
      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF]"
        >
          New password
        </label>
        <div className="relative">
          <Lock className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            className="w-full h-10 rounded-lg bg-[#F4F6FB] dark:bg-[#070A12] border border-[#D8DFEE] dark:border-[#242E47] pl-9 pr-10 text-sm text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#6B7A96] outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#1D4ED8]/15 dark:focus:ring-[#3B82F6]/20 transition-colors"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4F5D78] hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:text-[#F1F5FF] cursor-pointer"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-red-600 dark:text-red-400">{errors.password.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <label
          htmlFor="confirmPassword"
          className="block text-xs font-semibold text-[#0B1220] dark:text-[#F1F5FF]"
        >
          Confirm new password
        </label>
        <div className="relative">
          <Lock className="h-4 w-4 text-[#4F5D78] dark:text-[#8F9EBC] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (confirmError) setConfirmError(null);
            }}
            placeholder="Re-enter your new password"
            className="w-full h-10 rounded-lg bg-[#F4F6FB] dark:bg-[#070A12] border border-[#D8DFEE] dark:border-[#242E47] pl-9 pr-10 text-sm text-[#0B1220] dark:text-[#F1F5FF] placeholder:text-[#6B7A96] outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#1D4ED8]/15 dark:focus:ring-[#3B82F6]/20 transition-colors"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((v) => !v)}
            aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4F5D78] hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:text-[#F1F5FF] cursor-pointer"
          >
            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {confirmError && (
          <p className="text-xs text-red-600 dark:text-red-400">{confirmError}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-10 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
      >
        {isSubmitting ? (
          <Spinner className="h-4 w-4 text-white" />
        ) : (
          <>
            <span>Save new password</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      subtitle="Choose a new password for your DataPlaza account."
    >
      <Suspense fallback={<Spinner className="mx-auto" />}>
        <ResetForm />
      </Suspense>
      <AuthFooterLink href="/login" prompt="Remember your password?" cta="Log In" />
    </AuthShell>
  );
}
