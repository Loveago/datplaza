import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex h-10 w-full rounded-lg border border-[#D8DFEE] bg-white px-3.5 py-2 text-sm text-[#0B1220] transition-colors placeholder:text-[#6B7A96] caret-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:placeholder:text-[#627294] dark:caret-[#3B82F6] dark:focus-visible:ring-[#3B82F6]",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[76px] w-full rounded-lg border border-[#D8DFEE] bg-white px-3.5 py-2.5 text-sm text-[#0B1220] transition-colors placeholder:text-[#6B7A96] caret-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:placeholder:text-[#627294] dark:caret-[#3B82F6] dark:focus-visible:ring-[#3B82F6]",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "flex h-10 w-full appearance-none rounded-lg border border-[#D8DFEE] bg-white px-3.5 py-2 text-sm text-[#0B1220] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:focus-visible:ring-[#3B82F6] [&>option]:bg-white [&>option]:text-[#0B1220] dark:[&>option]:bg-[#0E1320] dark:[&>option]:text-[#F1F5FF]",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-sm font-semibold leading-none text-[#0B1220] dark:text-[#F1F5FF]",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";
