"use client";

import React, { createContext, useCallback, useContext, useState } from "react";

export type ToastType = "success" | "warning" | "error";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (message: string, type: ToastType = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-md right-md z-50 flex flex-col gap-xs pointer-events-none"
      >
        {toasts.map((toast) => {
          const borderClass =
            toast.type === "error"
              ? "border-l-error"
              : toast.type === "warning"
                ? "border-l-warning"
                : "border-l-success";
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto bg-surface border border-border border-l-4 ${borderClass} rounded px-sm py-xs text-on-surface font-body text-body-sm shadow-lg max-w-sm`}
            >
              {toast.message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
