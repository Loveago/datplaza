import * as React from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link";
type Size = "default" | "sm" | "lg" | "icon";

const variants: Record<Variant, string> = {
  default:
    "bg-[#1D4ED8] text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:text-white dark:hover:bg-[#60A5FA] focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6]",
  destructive:
    "bg-[#DC2626] text-white hover:bg-[#B91C1C] dark:bg-[#EF4444] dark:hover:bg-[#DC2626] focus-visible:ring-[#DC2626] dark:focus-visible:ring-[#EF4444]",
  outline:
    "border border-[#D8DFEE] bg-white text-[#0B1220] hover:bg-[#EAEEF7] dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:hover:bg-[#161D31] focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6]",
  secondary:
    "bg-[#EAEEF7] text-[#0B1220] hover:bg-[#D8DFEE] dark:bg-[#161D31] dark:text-[#F1F5FF] dark:hover:bg-[#242E47] focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6]",
  ghost:
    "text-[#4F5D78] hover:bg-[#EAEEF7] hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:bg-[#161D31] dark:hover:text-[#F1F5FF] focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6]",
  link: "text-[#1D4ED8] underline-offset-4 hover:underline dark:text-[#3B82F6] focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6]",
};

const sizes: Record<Size, string> = {
  default: "h-10 px-4 py-2 text-sm",
  sm: "h-8 px-3 text-xs",
  lg: "h-11 px-6 text-base",
  icon: "h-9 w-9",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type, ...props }, ref) => (
    <button
      ref={ref}
      type={type ?? "button"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F6FB] dark:focus-visible:ring-offset-[#070A12] disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
