import React from "react";

export type BadgeVariant =
  | "success"
  | "warning"
  | "error"
  | "muted"
  | "primary"
  | "numeric";

export interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  success:
    "px-3 py-1 rounded-full bg-success/15 text-success border border-success/30 font-label text-label-sm whitespace-nowrap",
  warning:
    "px-3 py-1 rounded-full bg-warning/15 text-warning border border-warning/30 font-label text-label-sm whitespace-nowrap",
  error:
    "px-3 py-1 rounded-full bg-error/15 text-error border border-error/30 font-label text-label-sm whitespace-nowrap",
  muted:
    "px-3 py-1 rounded-full bg-muted/15 text-muted border border-border/50 font-label text-label-sm whitespace-nowrap",
  primary:
    "px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/30 font-label text-label-sm whitespace-nowrap",
  numeric:
    "min-w-[24px] px-2 py-0.5 rounded-full bg-error text-on-error font-label text-label-sm tabular-nums justify-center",
};

export function Badge({
  variant = "primary",
  children,
  className = "",
  "aria-label": ariaLabel,
}: BadgeProps) {
  return (
    <span
      role="status"
      aria-label={ariaLabel}
      className={`inline-flex items-center ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
