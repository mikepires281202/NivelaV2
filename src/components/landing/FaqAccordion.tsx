"use client";

import { useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Só sei usar o básico de Excel ou informática. Consigo usar a Nivela?",
    answer:
      "Sim. A Nivela foi desenhada para substituir planilhas complicadas. As telas têm poucos campos, linguagem direta do dia a dia da loja e você não precisa configurar fórmulas nem fazer treinamento longo.",
  },
  {
    question: "Minha equipe de até 5 funcionários consegue usar junto?",
    answer:
      "Sim. Os planos cobrem 1 loja física com até 5 usuários. Quando alguém registra uma entrada ou saída no balcão, o saldo atualiza na hora para todos.",
  },
  {
    question: "Se eu trocar ou quebrar o computador da loja, perco os dados?",
    answer:
      "Não. Tudo fica salvo em nuvem em um ambiente isolado exclusivo da sua loja. Basta entrar com seu e-mail e senha em outro computador ou celular para ver o estoque completo.",
  },
  {
    question: "Posso cancelar quando quiser se não me adaptar?",
    answer:
      "Sim. No plano mensal não existe fidelidade nem multa: você pode cancelar quando quiser. No plano anual, você garante 37% de desconto no valor mensal com total transparência sobre o período contratado.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-white/10 border-y border-white/10">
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
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold text-[#F8F9FA] transition-colors duration-150 hover:text-[#C5A059] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A059] sm:py-6 sm:text-lg cursor-pointer"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-lg font-normal leading-none transition-all duration-200 ${
                    isOpen
                      ? "rotate-45 border-[#C5A059] bg-[#C5A059] text-[#1E212B]"
                      : "border-white/20 text-[#C5A059]"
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
                <p className="pb-6 pr-8 text-sm leading-relaxed text-[#C4C8D4] sm:text-base">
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
