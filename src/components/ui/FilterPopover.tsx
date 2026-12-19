"use client";

import React, { useEffect, useRef, useState } from "react";

export interface FilterPopoverProps {
  title: string;
  onReset: () => void;
  children: React.ReactNode;
}

export function FilterPopover({
  title,
  onReset,
  children,
}: FilterPopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center justify-center gap-xs px-sm py-xs bg-surface text-on-surface border border-border rounded font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-header focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
      >
        <span
          className="material-symbols-outlined text-[20px] text-muted"
          aria-hidden="true"
        >
          filter_list
        </span>
        <span>Filtros</span>
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-30 w-80 bg-surface border border-border rounded-lg p-sm flex flex-col gap-sm shadow-2xl">
          <div className="flex items-center justify-between border-b border-border/40 pb-xs">
            <span className="font-label text-label-lg text-on-surface">
              {title}
            </span>
            <button
              type="button"
              onClick={onReset}
              className="font-label text-label-sm text-primary hover:underline cursor-pointer"
            >
              Limpar
            </button>
          </div>
          {children}
        </div>
      )}
    </div>
  );
}
