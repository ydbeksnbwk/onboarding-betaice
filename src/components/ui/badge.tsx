import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "navy" | "ice" | "success" | "warning" | "danger" | "outline";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-[#DFF3FF] text-[#092C5C]",
  navy: "bg-[#092C5C] text-white",
  ice: "bg-[#4DA9E8]/15 text-[#1D70B7]",
  success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border border-amber-200",
  danger: "bg-rose-50 text-rose-700 border border-rose-200",
  outline: "border border-slate-200 text-slate-600 bg-white",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
