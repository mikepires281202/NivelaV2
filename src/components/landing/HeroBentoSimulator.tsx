"use client";

import { useEffect, useRef, useState } from "react";

interface ToastState {
  delta: number;
  visible: boolean;
}

export function HeroBentoSimulator() {
  const [balance, setBalance] = useState(12);
  const [toast, setToast] = useState<ToastState>({ delta: 0, visible: false });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerToast = (delta: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ delta, visible: true });
    timerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2500);
  };

  const handleEntry = () => {
    setBalance((prev) => prev + 1);
    triggerToast(1);
  };

  const handleExit = () => {
    setBalance((prev) => {
      if (prev <= 0) return 0;
      triggerToast(-1);
      return prev - 1;
    });
  };

  const status =
    balance === 0
      ? {
          label: "Sem estoque",
          classes: "border-rose-400/30 bg-rose-500/15 text-rose-200",
          dot: "bg-rose-400",
        }
      : balance <= 5
        ? {
            label: "Repor em breve",
            classes: "border-[#C5A059]/40 bg-[#C5A059]/15 text-[#E8C988]",
            dot: "bg-[#C5A059]",
          }
        : {
            label: "Em dia",
            classes: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
            dot: "bg-emerald-400",
          };

  return (
    <div className="relative min-w-0">
      {/* Subtle gold ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-3xl bg-[radial-gradient(circle_at_70%_20%,rgba(197,160,89,0.22),transparent_65%)] blur-xl"
      />

      {/* Floating fintech notification */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute -top-4 right-3 z-20 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full border border-[#C5A059]/50 bg-[#15171F]/95 px-3.5 py-1.5 text-xs font-medium text-[#F8F9FA] shadow-lg backdrop-blur-md transition-all duration-300 ease-out sm:right-4 ${
          toast.visible
            ? "translate-y-0 opacity-100"
            : "-translate-y-2 opacity-0"
        }`}
      >
        <span
          aria-hidden="true"
          className={`h-2 w-2 shrink-0 rounded-full ${
            toast.delta >= 0 ? "bg-emerald-400" : "bg-rose-400"
          }`}
        />
        <span className="truncate">
          Saldo atualizado em tempo real • Agora{" "}
          <span
            className={`font-semibold tabular-nums ${
              toast.delta >= 0 ? "text-emerald-300" : "text-rose-300"
            }`}
          >
            ({toast.delta >= 0 ? "+1 un." : "-1 un."})
          </span>
        </span>
      </div>

      {/* Main bento showcase card */}
      <div className="relative rounded-2xl border border-white/10 bg-[#15171F]/90 p-5 shadow-2xl backdrop-blur-md sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A059]">
              Simulação ao vivo
            </p>
            <p className="mt-1 truncate text-sm font-medium text-[#C4C8D4]">
              Teste clicar nos botões abaixo
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${status.classes}`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
            />
            {status.label}
          </span>
        </div>

        {/* Product info & balance */}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-[#9CA3AF]">
              Produto exemplo
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[#F8F9FA] sm:text-xl">
              Camiseta Algodão P
            </h2>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-medium text-[#9CA3AF]">Saldo</p>
            <p className="mt-0.5 text-3xl font-bold tracking-tight text-[#F8F9FA] tabular-nums sm:text-4xl">
              {balance}{" "}
              <span className="text-base font-medium text-[#C4C8D4]">un.</span>
            </p>
          </div>
        </div>

        {/* Interactive controls */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleEntry}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C5A059] px-4 py-3 text-sm font-semibold text-[#1E212B] transition-all duration-150 hover:bg-[#D4B26A] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8F9FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#15171F] cursor-pointer"
          >
            <span aria-hidden="true" className="text-base font-bold leading-none">
              +
            </span>
            <span>Entrada</span>
          </button>

          <button
            type="button"
            onClick={handleExit}
            disabled={balance === 0}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-[#F8F9FA] transition-all duration-150 hover:border-[#C5A059]/60 hover:bg-white/[0.08] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] focus-visible:ring-offset-2 focus-visible:ring-offset-[#15171F] cursor-pointer"
          >
            <span aria-hidden="true" className="text-base font-bold leading-none">
              −
            </span>
            <span>Saída</span>
          </button>
        </div>

        {/* Subtle footer readout */}
        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#9CA3AF]">
          <span>Aviso automático abaixo de 5 un.</span>
          <span className="font-medium text-[#C5A059] tabular-nums">
            {balance > 0 ? "Sincronizado" : "Repor agora"}
          </span>
        </div>
      </div>
    </div>
  );
}
