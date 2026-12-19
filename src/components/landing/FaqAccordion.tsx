"use client";

import { useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Só sei usar o básico de Excel. Vou conseguir usar a Nivela?",
    answer:
      "Sim. A Nivela foi feita justamente para substituir planilhas complicadas. As telas têm poucos campos, linguagem direta do dia a dia da loja e você não precisa configurar fórmulas nem tabelas complexas para começar.",
  },
  {
    question: "Minha equipe da loja também consegue acessar?",
    answer:
      "Sim. Todos os planos permitem o uso por até 5 pessoas da mesma loja (dono e funcionários do caixa ou estoque). Cada entrada ou saída registrada fica salva com data, hora e quem fez a movimentação.",
  },
  {
    question: "Se eu trocar de computador ou celular, perco os dados do estoque?",
    answer:
      "Não. Seus dados ficam salvos na nuvem em um ambiente isolado exclusivo da sua loja. Basta entrar com seu e-mail e senha em qualquer computador ou celular para ver o estoque atualizado na hora.",
  },
  {
    question: "Posso cancelar quando quiser se não me adaptar?",
    answer:
      "Sim. No plano mensal não há fidelidade nem multa: você pode cancelar a qualquer momento. No plano anual, você garante 37% de desconto no valor mensal e também tem total transparência sobre o período contratado.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#1E212B]/15 rounded-xl border border-[#1E212B]/15 bg-white">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const buttonId = `faq-button-${index}`;

        return (
          <div key={item.question}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[#1E212B] transition-colors duration-150 hover:bg-[#F8F9FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A059] sm:px-6 sm:py-5 cursor-pointer"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#1E212B]/20 text-sm font-bold text-[#1E212B] transition-transform duration-200 ${
                    isOpen ? "rotate-45 bg-[#C5A059]/20" : ""
                  }`}
                >
                  +
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-all duration-200 ease-out ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-[#474C59] sm:px-6 sm:text-base">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
