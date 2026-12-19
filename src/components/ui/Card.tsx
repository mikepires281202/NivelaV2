import React from "react";

export interface KpiCardProps {
  title: string;
  value: string | number;
  icon: string;
  iconColorClass?: string;
  valueColorClass?: string;
  footer?: React.ReactNode;
}

export function KpiCard({
  title,
  value,
  icon,
  iconColorClass = "text-primary",
  valueColorClass = "text-on-surface",
  footer,
}: KpiCardProps) {
  return (
    <article className="bg-surface border border-border rounded-lg p-md flex flex-col justify-between gap-xs h-full">
      <header className="flex items-center justify-between gap-xs">
        <h2 className="font-body text-body-sm text-muted">{title}</h2>
        <span
          className={`material-symbols-outlined text-[20px] ${iconColorClass}`}
          aria-hidden="true"
        >
          {icon}
        </span>
      </header>
      <div>
        <p
          className={`font-headline text-headline-lg tabular-nums ${valueColorClass}`}
        >
          {value}
        </p>
      </div>
      {footer && <footer className="flex items-center gap-xs">{footer}</footer>}
    </article>
  );
}

export interface SurfaceCardProps {
  children: React.ReactNode;
  className?: string;
}

export function SurfaceCard({ children, className = "" }: SurfaceCardProps) {
  return (
    <article
      className={`bg-surface border border-border rounded-lg p-md ${className}`}
    >
      {children}
    </article>
  );
}
