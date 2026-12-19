import type { Metadata } from "next";
import Link from "next/link";
import { FaqAccordion } from "@/components/landing/FaqAccordion";

export const metadata: Metadata = {
  title: "Nivela — Controle de estoque em tempo real para lojas físicas",
  description:
    "Acabe com a divergência de estoque da sua loja sem depender de planilhas complicadas. Controle simples e em tempo real para lojas de bairro.",
};

const PLAN_BENEFITS = [
  "1 loja física",
  "Até 5 usuários na equipe",
  "Controle de entrada e saída em tempo real",
  "Dados protegidos na nuvem",
];

function CtaButton({
  href = "/cadastro",
  className = "",
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-lg bg-[#C5A059] px-6 py-3 text-sm font-semibold text-[#1E212B] shadow-sm transition-colors duration-150 hover:bg-[#b59049] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E212B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] ${className}`}
    >
      Criar conta
    </Link>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1E212B] font-[family-name:var(--font-inter)] antialiased selection:bg-[#C5A059]/30 selection:text-[#1E212B]">
      {/* 1. Header simples */}
      <header className="sticky top-0 z-30 border-b border-[#1E212B]/10 bg-[#F8F9FA]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-[#1E212B]"
          >
            Nivela
          </Link>
          <CtaButton className="px-5 py-2.5" />
        </div>
      </header>

      <main>
        {/* 2. Hero (Primeira Dobra) */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-6">
              <span className="inline-flex items-center rounded-full border border-[#C5A059]/60 bg-[#C5A059]/15 px-3.5 py-1 text-xs font-semibold text-[#1E212B]">
                Para lojas físicas de bairro (1 a 5 funcionários)
              </span>

              <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1E212B] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
                Acabe com a divergência de estoque da sua loja sem depender de
                planilhas complicadas.
              </h1>

              <p className="text-base leading-relaxed text-[#474C59] sm:text-lg">
                Cadastre seus produtos em poucos segundos e acompanhe cada
                entrada e saída em tempo real. Saiba exatamente o que tem na
                prateleira antes de fechar uma venda.
              </p>

              <div className="flex flex-col items-start gap-3 pt-1">
                <CtaButton className="px-8 py-3.5 text-base" />
                <p className="text-xs font-medium text-[#5A6070] sm:text-sm">
                  Sem jargão técnico. Comece em minutos no computador ou celular.
                </p>
              </div>
            </div>

            {/* Mockup UI leve — Entradas e Saídas em Tempo Real */}
            <div className="min-w-0 lg:col-span-6">
              <div className="rounded-2xl border border-[#1E212B]/15 bg-white p-4 shadow-lg sm:p-6">
                <div className="flex items-center justify-between border-b border-[#1E212B]/10 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#5A6070]">
                      Nivela • Loja Centro
                    </p>
                    <h2 className="text-base font-bold text-[#1E212B]">
                      Entradas e Saídas em Tempo Real
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    Atualizado agora
                  </span>
                </div>

                {/* Mini resumo */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
                  <div className="rounded-xl border border-[#1E212B]/10 bg-[#F8F9FA] p-3">
                    <p className="text-[11px] font-medium text-[#5A6070]">
                      Produtos ativos
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#1E212B] tabular-nums">
                      148
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#1E212B]/10 bg-[#F8F9FA] p-3">
                    <p className="text-[11px] font-medium text-[#5A6070]">
                      Saídas hoje
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#1E212B] tabular-nums">
                      24 un.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#C5A059]/50 bg-[#C5A059]/10 p-3">
                    <p className="text-[11px] font-medium text-[#1E212B]">
                      Repor logo
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#1E212B] tabular-nums">
                      3 itens
                    </p>
                  </div>
                </div>

                {/* Lista de movimentações */}
                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between rounded-xl border border-[#1E212B]/10 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1E212B]">
                        Camiseta Algodão Básica (M)
                      </p>
                      <p className="text-xs text-[#5A6070]">
                        Venda balcão • há 2 min
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-800 border border-rose-200 tabular-nums">
                        Saída -2
                      </span>
                      <span className="text-xs font-semibold text-[#1E212B] tabular-nums">
                        Saldo: 14
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#1E212B]/10 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1E212B]">
                        Café Torrado Especial 500g
                      </p>
                      <p className="text-xs text-[#5A6070]">
                        Reposição fornecedor • há 18 min
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-200 tabular-nums">
                        Entrada +12
                      </span>
                      <span className="text-xs font-semibold text-[#1E212B] tabular-nums">
                        Saldo: 28
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#C5A059]/60 bg-[#C5A059]/10 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1E212B]">
                        Garrafa Térmica 1L Inox
                      </p>
                      <p className="text-xs text-[#474C59]">
                        Abaixo do mínimo (mín. 5)
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="rounded-md bg-[#1E212B] px-2 py-0.5 text-xs font-semibold text-[#C5A059] tabular-nums">
                        Saldo: 2
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Seção de Problema */}
        <section className="border-t border-[#1E212B]/10 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-[#1E212B] sm:text-3xl">
                O estoque da planilha nunca bate com a prateleira?
              </h2>
              <p className="mt-3 text-base text-[#474C59]">
                Quando o controle depende de memória, caderno ou planilhas
                soltas, quem perde é o caixa da loja.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              <article className="rounded-2xl border border-[#1E212B]/15 bg-[#F8F9FA] p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#1E212B] text-sm font-bold text-[#C5A059] tabular-nums">
                  01
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#1E212B]">
                  Venda perdida por furo de estoque
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#474C59]">
                  O sistema ou a planilha diz que ainda tem 3 peças, você
                  promete para o cliente e, na hora de buscar na prateleira, o
                  produto já acabou.
                </p>
              </article>

              <article className="rounded-2xl border border-[#1E212B]/15 bg-[#F8F9FA] p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#1E212B] text-sm font-bold text-[#C5A059] tabular-nums">
                  02
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#1E212B]">
                  Planilhas quebradas e desatualizadas
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#474C59]">
                  Basta um funcionário esquecer de anotar uma saída ou apagar uma
                  fórmula sem querer para a contagem inteira da semana ficar
                  errada.
                </p>
              </article>

              <article className="rounded-2xl border border-[#1E212B]/15 bg-[#F8F9FA] p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#1E212B] text-sm font-bold text-[#C5A059] tabular-nums">
                  03
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#1E212B]">
                  Sistemas complexos demais
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#474C59]">
                  ERPs cheios de siglas fiscais e dezenas de abas que ninguém da
                  equipe tem tempo de aprender no meio do atendimento no balcão.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 4. Seção de Demonstração da Solução */}
        <section className="border-t border-[#1E212B]/10 bg-[#F8F9FA] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-[#1E212B] sm:text-3xl">
                Controle em tempo real com telas diretas ao ponto
              </h2>
              <p className="mt-3 text-base text-[#474C59]">
                Sem menus escondidos. Tudo o que você precisa para cadastrar e
                movimentar está na primeira tela.
              </p>
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-2">
              {/* Bloco 1: Tela de Cadastro Simples */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#1E212B]/15 bg-white p-6 shadow-sm">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6D2E]">
                    Passo 1 • Cadastro sem complicação
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[#1E212B]">
                    Tela de Cadastro Simples
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#474C59]">
                    Preencha apenas nome, código, preço de custo e estoque
                    mínimo. Em menos de 20 segundos o item já está pronto para
                    ser controlado por toda a loja.
                  </p>
                </div>

                <div className="mt-6 rounded-xl border border-[#1E212B]/15 bg-[#F8F9FA] p-4">
                  <div className="mb-3 flex items-center justify-between border-b border-[#1E212B]/10 pb-2">
                    <span className="text-xs font-bold text-[#1E212B]">
                      Nova mercadoria
                    </span>
                    <span className="rounded bg-[#C5A059]/25 px-2 py-0.5 text-[11px] font-semibold text-[#1E212B]">
                      4 campos essenciais
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#1E212B]/15 bg-white px-3 py-2">
                      <p className="text-[11px] font-medium text-[#5A6070]">
                        Nome do produto
                      </p>
                      <p className="text-xs font-semibold text-[#1E212B]">
                        Filtro de Linha 5 Tomadas
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#1E212B]/15 bg-white px-3 py-2">
                      <p className="text-[11px] font-medium text-[#5A6070]">
                        Código / SKU
                      </p>
                      <p className="text-xs font-semibold text-[#1E212B] tabular-nums">
                        FLT-005
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#1E212B]/15 bg-white px-3 py-2">
                      <p className="text-[11px] font-medium text-[#5A6070]">
                        Custo unitário
                      </p>
                      <p className="text-xs font-semibold text-[#1E212B] tabular-nums">
                        R$ 34,90
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#1E212B]/15 bg-white px-3 py-2">
                      <p className="text-[11px] font-medium text-[#5A6070]">
                        Aviso de estoque mínimo
                      </p>
                      <p className="text-xs font-semibold text-[#1E212B] tabular-nums">
                        5 unidades
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bloco 2: Controle de Entrada e Saída em Tempo Real */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#1E212B]/15 bg-white p-6 shadow-sm">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6D2E]">
                    Passo 2 • Saldo atualizado na hora
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[#1E212B]">
                    Controle de Entrada e Saída em Tempo Real
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#474C59]">
                    Chegou mercadoria ou vendeu no balcão? Registre com dois
                    cliques. O saldo muda na hora para toda a equipe, com alerta
                    visual quando o item precisa de reposição.
                  </p>
                </div>

                <div className="mt-6 rounded-xl border border-[#1E212B]/15 bg-[#1E212B] p-4 text-white">
                  <div className="mb-3 flex items-center justify-between border-b border-white/15 pb-2">
                    <span className="text-xs font-semibold text-[#F8F9FA]">
                      Filtro de Linha 5 Tomadas
                    </span>
                    <span className="rounded-full bg-[#C5A059] px-2.5 py-0.5 text-[11px] font-bold text-[#1E212B] tabular-nums">
                      Saldo atual: 18 un.
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-xs">
                      <span className="text-[#F8F9FA]">
                        Entrada • Compra fornecedor
                      </span>
                      <span className="font-bold text-emerald-300 tabular-nums">
                        +10 un.
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-xs">
                      <span className="text-[#F8F9FA]">
                        Saída • Venda balcão
                      </span>
                      <span className="font-bold text-rose-300 tabular-nums">
                        -2 un.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Seção Quebra de Objeções */}
        <section className="border-t border-[#1E212B]/10 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-[#1E212B] sm:text-3xl">
                Feito para quem não tem tempo a perder
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              <article className="rounded-2xl border border-[#1E212B]/15 bg-[#F8F9FA] p-6">
                <h3 className="text-lg font-bold text-[#1E212B]">
                  Cadastro rápido, sem parar a loja
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#474C59]">
                  Você não precisa cadastrar tudo de uma vez. Comece pelos
                  produtos que mais vendem hoje e vá incluindo o restante aos
                  poucos, em segundos.
                </p>
              </article>

              <article className="rounded-2xl border border-[#1E212B]/15 bg-[#F8F9FA] p-6">
                <h3 className="text-lg font-bold text-[#1E212B]">
                  Aprendizado em minutos
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#474C59]">
                  Se você ou seu funcionário sabem preencher uma mensagem no
                  WhatsApp ou uma planilha básica, já sabem operar a Nivela sem
                  treinamento longo.
                </p>
              </article>

              <article className="rounded-2xl border border-[#1E212B]/15 bg-[#F8F9FA] p-6">
                <h3 className="text-lg font-bold text-[#1E212B]">
                  Dados protegidos na nuvem
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#474C59]">
                  Cada loja opera em um ambiente isolado e seguro na nuvem.
                  Mesmo se o computador da loja quebrar, seu estoque continua
                  intacto e acessível.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 6. Seção de Preços */}
        <section
          id="precos"
          className="border-t border-[#1E212B]/10 bg-[#F8F9FA] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-[#1E212B] sm:text-3xl">
                Preço simples e transparente para sua loja
              </h2>
              <p className="mt-3 text-base text-[#474C59]">
                Escolha como prefere pagar. Todos os recursos liberados desde o
                primeiro dia.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {/* Plano Mensal */}
              <article className="flex flex-col justify-between rounded-2xl border border-[#1E212B]/15 bg-white p-6 shadow-sm sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold text-[#1E212B]">
                      Plano Mensal
                    </h3>
                    <span className="rounded-full border border-[#1E212B]/20 bg-[#F8F9FA] px-3 py-1 text-xs font-semibold text-[#1E212B]">
                      Flexível
                    </span>
                  </div>

                  <div className="mt-6">
                    <p className="text-3xl font-bold text-[#1E212B] tabular-nums sm:text-4xl">
                      R$ 29,98
                      <span className="text-base font-medium text-[#5A6070]">
                        /mês
                      </span>
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#1E212B] tabular-nums">
                      Total anual: R$ 359,76 por ano
                    </p>
                    <p className="mt-1 text-sm text-[#5A6070]">
                      Cobrança mensal, sem fidelidade
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-[#1E212B]/10 pt-6">
                    {PLAN_BENEFITS.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2.5 text-sm text-[#1E212B]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1E212B] text-[10px] font-bold text-[#C5A059]"
                        >
                          ✓
                        </span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <CtaButton
                    href="/cadastro?plano=mensal"
                    className="w-full py-3.5 text-base"
                  />
                </div>
              </article>

              {/* Plano Anual (Destaque #C5A059) */}
              <article className="flex flex-col justify-between rounded-2xl border-2 border-[#C5A059] bg-white p-6 shadow-md sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold text-[#1E212B]">
                      Plano Anual
                    </h3>
                    <span className="rounded-full bg-[#C5A059] px-3 py-1 text-xs font-bold text-[#1E212B] tabular-nums">
                      Mais vantajoso • 37% OFF
                    </span>
                  </div>

                  <div className="mt-6">
                    <p className="text-3xl font-bold text-[#1E212B] tabular-nums sm:text-4xl">
                      R$ 19,00
                      <span className="text-base font-medium text-[#5A6070]">
                        /mês
                      </span>
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#1E212B] tabular-nums">
                      Total anual: R$ 228,00 por ano
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#8C6D2E] tabular-nums">
                      Economize R$ 131,76/ano (R$ 10,98/mês de desconto)
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-[#1E212B]/10 pt-6">
                    {PLAN_BENEFITS.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2.5 text-sm text-[#1E212B]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#C5A059] text-[10px] font-bold text-[#1E212B]"
                        >
                          ✓
                        </span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <CtaButton
                    href="/cadastro?plano=anual"
                    className="w-full py-3.5 text-base"
                  />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 7. FAQ enxuto */}
        <section className="border-t border-[#1E212B]/10 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-[#1E212B] sm:text-3xl">
                Dúvidas frequentes
              </h2>
            </div>

            <FaqAccordion />
          </div>
        </section>

        {/* 8. CTA Final */}
        <section className="border-t border-[#1E212B]/10 bg-[#1E212B] py-16 text-center text-[#F8F9FA] sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Veja seu estoque bater com a prateleira hoje mesmo
            </h2>
            <p className="mt-3 text-base text-[#CBD5E1]">
              Crie sua conta em minutos e comece a controlar entradas e saídas
              em tempo real com sua equipe.
            </p>
            <div className="mt-8 flex justify-center">
              <CtaButton className="px-8 py-3.5 text-base focus-visible:ring-[#C5A059] focus-visible:ring-offset-[#1E212B]" />
            </div>
          </div>
        </section>
      </main>

      {/* Rodapé minimalista */}
      <footer className="border-t border-white/10 bg-[#1E212B] py-8 text-[#CBD5E1]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <span className="text-base font-bold text-white">Nivela</span>
          <p className="text-sm text-[#CBD5E1]">
            Nivela — Controle de estoque para pequenas lojas físicas
          </p>
        </div>
      </footer>
    </div>
  );
}
