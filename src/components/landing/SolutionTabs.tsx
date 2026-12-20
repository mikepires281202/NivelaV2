"use client";

import { useState } from "react";

interface TabItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

const TABS: TabItem[] = [
  {
    id: "cadastro",
    number: "01",
    title: "Cadastro simples",
    description:
      "Poucos campos essenciais. Você coloca o produto no ar em segundos, sem preencher códigos fiscais.",
  },
  {
    id: "movimentacao",
    number: "02",
    title: "Entrada e saída em tempo real",
    description:
      "Registrou venda ou reposição? O saldo muda na mesma hora para toda a equipe da loja.",
  },
  {
    id: "linguagem",
    number: "03",
    title: "Linguagem clara",
    description:
      "Nada de termos técnicos. Você bate o olho e entende o que está em dia e o que precisa repor.",
  },
];

export function SolutionTabs() {
  const [activeId, setActiveId] = useState<string>("cadastro");

  return (
    <div className="mt-12 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left column: clickable numbered tabs */}
      <div
        role="tablist"
        aria-label="Recursos da Nivela"
        className="flex min-w-0 flex-col lg:col-span-5"
      >
        {TABS.map((tab) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveId(tab.id)}
              className={`group flex flex-col gap-1.5 border-l-2 px-5 py-5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A059] cursor-pointer ${
                isActive
                  ? "border-[#C5A059] bg-white/[0.04] text-[#F8F9FA]"
                  : "border-white/10 text-[#9CA3AF] hover:border-white/30 hover:text-[#F8F9FA]"
              }`}
            >
              <span
                className={`text-xs font-semibold tracking-[0.18em] tabular-nums transition-colors ${
                  isActive ? "text-[#C5A059]" : "text-[#9CA3AF]/70"
                }`}
              >
                {tab.number}
              </span>
              <span className="text-lg font-semibold leading-snug sm:text-xl">
                {tab.title}
              </span>
              <span
                className={`text-sm leading-relaxed transition-colors ${
                  isActive ? "text-[#C4C8D4]" : "text-[#9CA3AF]/80"
                }`}
              >
                {tab.description}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right column: stylized SaaS showcase mockup */}
      <div className="min-w-0 lg:col-span-7">
        <div
          id={`panel-${activeId}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeId}`}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#15171F] p-6 shadow-2xl sm:p-8"
        >
          {/* Decorative window chrome */}
          <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-white/15"
              />
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-white/15"
              />
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#C5A059]/70"
              />
            </div>
            <span className="text-xs font-medium text-[#9CA3AF]">
              {activeId === "cadastro"
                ? "Novo produto"
                : activeId === "movimentacao"
                  ? "Movimentações • Agora"
                  : "Resumo da prateleira"}
            </span>
          </div>

          {activeId === "cadastro" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#1E212B]/80 px-4 py-3.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                  Nome do produto
                </p>
                <p className="mt-1 text-base font-medium text-[#F8F9FA]">
                  Camiseta Algodão P
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#1E212B]/80 px-4 py-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                    Preço de custo
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#F8F9FA] tabular-nums">
                    R$ 32,00
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#1E212B]/80 px-4 py-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                    Estoque mínimo
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#F8F9FA] tabular-nums">
                    5 unidades
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-xs text-[#9CA3AF]">
                  Pronto para controlar em menos de 20 segundos
                </span>
                <span className="inline-flex items-center justify-center rounded-lg bg-[#C5A059] px-5 py-2.5 text-sm font-semibold text-[#1E212B]">
                  Salvar produto
                </span>
              </div>
            </div>
          )}

          {activeId === "movimentacao" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1E212B]/80 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#F8F9FA]">
                    Café Especial Torrado 500g
                  </p>
                  <p className="mt-0.5 text-xs text-[#9CA3AF]">
                    Reposição fornecedor • há 2 min
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200 tabular-nums">
                    Entrada +15
                  </span>
                  <span className="text-xs font-semibold text-[#F8F9FA] tabular-nums">
                    Saldo: 28
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1E212B]/80 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#F8F9FA]">
                    Camiseta Algodão P
                  </p>
                  <p className="mt-0.5 text-xs text-[#9CA3AF]">
                    Venda no balcão • há 9 min
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-200 tabular-nums">
                    Saída −2
                  </span>
                  <span className="text-xs font-semibold text-[#F8F9FA] tabular-nums">
                    Saldo: 12
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C5A059]/30 bg-[#C5A059]/10 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#F8F9FA]">
                    Garrafa Térmica Inox 1L
                  </p>
                  <p className="mt-0.5 text-xs text-[#E8C988]">
                    Abaixo do mínimo (5 un.) • há 24 min
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-200 tabular-nums">
                    Saída −1
                  </span>
                  <span className="text-xs font-semibold text-[#E8C988] tabular-nums">
                    Saldo: 3
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeId === "linguagem" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4">
                  <p className="text-xs font-semibold text-emerald-200">
                    Em dia
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#F8F9FA] tabular-nums">
                    142
                  </p>
                  <p className="mt-1 text-xs text-[#C4C8D4]">
                    Prateleira abastecida
                  </p>
                </div>

                <div className="rounded-xl border border-[#C5A059]/40 bg-[#C5A059]/15 p-4">
                  <p className="text-xs font-semibold text-[#E8C988]">
                    Repor em breve
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#F8F9FA] tabular-nums">
                    4
                  </p>
                  <p className="mt-1 text-xs text-[#C4C8D4]">
                    Abaixo do mínimo
                  </p>
                </div>

                <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4">
                  <p className="text-xs font-semibold text-rose-200">
                    Acabou na prateleira
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#F8F9FA] tabular-nums">
                    2
                  </p>
                  <p className="mt-1 text-xs text-[#C4C8D4]">
                    Pedir ao fornecedor
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#1E212B]/80 px-4 py-3 text-sm text-[#C4C8D4]">
                Sem siglas contábeis. Cada alerta mostra exatamente o que fazer
                para não perder venda.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
