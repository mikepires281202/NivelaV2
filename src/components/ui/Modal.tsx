"use client";

import React, { useEffect } from "react";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 bg-background/80 backdrop-blur-[2px] flex items-center justify-center p-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`bg-surface border border-border rounded-lg w-full ${maxWidthClass} p-md flex flex-col gap-md shadow-2xl`}
      >
        <header className="flex items-center justify-between border-b border-border/40 pb-sm">
          <div className="flex flex-col">
            <h3 className="font-headline text-headline-md text-on-surface">
              {title}
            </h3>
            {subtitle && (
              <span className="font-body text-body-sm text-muted">
                {subtitle}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label="Fechar modal"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded text-muted hover:text-on-surface hover:bg-surface-header transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
