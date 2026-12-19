"use client";

import React from "react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: string;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "px-sm py-xs bg-primary text-on-primary rounded font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
  secondary:
    "px-sm py-xs bg-secondary text-on-secondary border border-border rounded font-label text-label-lg hover:bg-surface-header focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
  danger:
    "px-sm py-xs bg-error text-on-error rounded font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error",
  ghost:
    "px-sm py-xs bg-surface text-on-surface border border-border rounded font-label text-label-lg hover:bg-surface-header focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
  icon: "w-9 h-9 rounded text-muted hover:text-on-surface hover:bg-surface-header focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
};

export function Button({
  variant = "primary",
  icon,
  loading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-xs transition-colors duration-state-change ease-state-change disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {icon && (
        <span
          className={`material-symbols-outlined text-[20px] ${
            variant === "secondary" || variant === "ghost" ? "text-muted" : ""
          } ${loading ? "animate-spin" : ""}`}
          aria-hidden="true"
        >
          {loading ? "progress_activity" : icon}
        </span>
      )}
      {children}
    </button>
  );
}
