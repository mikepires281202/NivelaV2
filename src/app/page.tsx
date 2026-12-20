import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { HeroBentoSimulator } from "@/components/landing/HeroBentoSimulator";
import { SolutionTabs } from "@/components/landing/SolutionTabs";

export const metadata: Metadata = {
  title: "Nivela — Controle de estoque em tempo real para lojas físicas",
  description:
    "Seu estoque bate. Sua loja anda. Controle de estoque simples e em tempo real para o dono de loja física de bairro.",
};

const HERO_BENEFITS = [
  {
    label: "1 loja física",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 9.75L4.9 5.3A1.5 1.5 0 0 1 6.35 4.2h11.3a1.5 1.5 0 0 1 1.45 1.1l1.15 4.45M3.75 9.75v9a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-9M3.75 9.75h16.5M9.75 20.25v-5.25h4.5v5.25"
      />
    ),
  },
  {
    label: "Até 5 usuários",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.118a7.5 7.5 0 0 1 15 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.5-1.632Z"
      />
    ),
  },
  {
    label: "Tempo real",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 13.5 14.25 2.25 12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"
      />
    ),
  },
  {
    label: "Dados na nuvem",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.332-7.257 3 3 0 0 0-3.758-3.848 5.25 5.25 0 0 0-10.233 2.33A4.502 4.502 0 0 0 2.25 15Z"
      />
    ),
  },
];

const PROBLEMS = [
  {
    number: "01",
    title: "Venda perdida na frente do cliente",
    description: "A planilha diz que tem 3, mas a prateleira está vazia.",
    tag: "RUPTURA",
  },
  {
    number: "02",
    title: "Planilha que quebra no fim do dia",
    description:
      "Uma fórmula apagada ou um esquecimento bagunça a semana inteira.",
    tag: "RETRABALHO",
  },
  {
    number: "03",
    title: "Sistemas feitos para contadores",
    description:
      "Telas cheias de siglas fazem você voltar para o caderno em dois dias.",
    tag: "COMPLEXIDADE",
  },
];

const OBJECTIONS = [
  {
    number: "01",
    title: "Cadastro no seu ritmo",
    description:
      "Comece pelos itens que mais giram e complete o resto sem travar a loja.",
  },
  {
    number: "02",
    title: "Curva de aprendizado mínima",
    description:
      "Se você já usou o básico de uma planilha, usa a Nivela em minutos.",
  },
  {
    number: "03",
    title: "Seus dados protegidos",
    description:
      "Ambiente isolado na nuvem por loja. Se o computador quebrar, seu estoque continua salvo.",
  },
];

const PLAN_BENEFITS = [
  "1 loja física",
  "Até 5 usuários",
  "Controle em tempo real",
  "Dados protegidos na nuvem",
];

function GoldCta({
  href = "/cadastro",
  className = "",
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-full bg-[#C5A059] px-6 py-3 text-sm font-semibold text-[#1E212B] transition-all duration-150 hover:bg-[#D4B26A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8F9FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E212B] ${className}`}
    >
      Criar conta
    </Link>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#1E212B] text-[#F8F9FA] font-[family-name:var(--font-inter)] antialiased selection:bg-[#C5A059] selection:text-[#1E212B]">
      {/* 1. Header minimalista translúcido */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1E212B]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-[#F8F9FA] sm:text-2xl"
          >
            Nivela<span className="text-[#C5A059]">.</span>
          </Link>
          <GoldCta className="px-5 py-2.5" />
        </div>
      </header>

      <main>
        {/* 2. Hero Dinâmico */}
        <section className="relative overflow-hidden bg-[#1E212B]">
          {/* Background image with subtle dark overlay */}
          <div className="pointer-events-none absolute inset-0">
            <Image
              src="/images/hero-bg.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#1E212B]/70 via-[#1E212B]/80 to-[#1E212B]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#1E212B]/90 via-[#1E212B]/55 to-[#1E212B]/70"
            />
          </div>

          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
              <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059]">
                  PARA LOJAS FÍSICAS DE BAIRRO • 1 A 5 FUNCIONÁRIOS
                </p>

                <h1 className="text-4xl font-bold leading-[1.06] tracking-tight text-[#F8F9FA] sm:text-5xl lg:text-[60px]">
                  <span className="block">Seu estoque bate.</span>
                  <span className="block text-[#C5A059]">Sua loja anda.</span>
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-[#C4C8D4] sm:text-lg">
                  Controle de estoque simples e em tempo real para o dono que
                  toca a loja no dia a dia. Chega de divergência entre a
                  planilha e a prateleira.
                </p>

                <div className="flex flex-col items-start gap-3 pt-1">
                  <GoldCta className="px-8 py-3.5 text-base" />
                  <p className="text-xs font-medium text-[#9CA3AF] sm:text-sm">
                    Comece em minutos no computador ou celular
                  </p>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-6">
                <HeroBentoSimulator />
              </div>
            </div>

            {/* Faixa horizontal de 4 benefícios */}
            <div className="mt-14 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-4 lg:mt-16">
              {HERO_BENEFITS.map((benefit) => (
                <div
                  key={benefit.label}
                  className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-[#E5E7EB]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    className="h-5 w-5 shrink-0 text-[#C5A059]"
                  >
                    {benefit.icon}
                  </svg>
                  <span className="truncate">{benefit.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Seção de Problema — Lista Editorial Interativa */}
        <section className="border-t border-white/10 bg-[#1E212B] py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059]">
                01 / O PROBLEMA
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#F8F9FA] sm:text-4xl lg:text-[44px]">
                O estoque da planilha nunca bate com a prateleira.
              </h2>
            </div>

            <div className="mt-12 divide-y divide-white/10 border-y border-white/10">
              {PROBLEMS.map((item) => (
                <article
                  key={item.number}
                  className="group grid items-start gap-4 py-8 transition-colors duration-200 hover:bg-white/[0.02] sm:px-3 md:grid-cols-12 md:items-center md:gap-6 md:py-10"
                >
                  <span className="text-sm font-semibold tracking-[0.16em] text-[#C5A059] tabular-nums md:col-span-1">
                    {item.number}
                  </span>

                  <h3 className="text-xl font-semibold tracking-tight text-[#F8F9FA] transition-colors duration-200 group-hover:text-[#C5A059] sm:text-2xl md:col-span-4">
                    {item.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#C4C8D4] sm:text-base md:col-span-4">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                    <span className="inline-flex items-center rounded-full border border-white/15 bg-[#15171F] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#E5E7EB]">
                      {item.tag}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-xl font-light text-[#9CA3AF] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C5A059]"
                    >
                      ↗
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Seção Editorial Clara — Conexão com a Loja Real */}
        <section className="bg-[#F8F9FA] py-20 text-[#1E212B] sm:py-24 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <h2 className="text-3xl font-bold leading-[1.08] tracking-tight text-[#1E212B] sm:text-4xl lg:text-[48px]">
                  Feito para o balcão, não para o escritório.
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-base leading-relaxed text-[#474C59] sm:text-lg">
                  Se você ou sua equipe já sabem usar o básico do Excel ou
                  anotar no caderno, aprendem a Nivela no primeiro dia. Sem
                  telas cheias de menus escondidos.
                </p>
              </div>
            </div>

            <div className="relative mt-10 sm:mt-12">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#1E212B]/10 shadow-xl sm:aspect-[16/9]">
                <Image
                  src="/images/loja-editorial.jpg"
                  alt="Balcão organizado de loja física de bairro com controle de estoque"
                  fill
                  sizes="(max-width: 1024px) 100vw, 1152px"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1E212B]/25 via-transparent to-transparent"
                />
              </div>

              {/* Selo / nota flutuante em Ouro Nobre */}
              <div className="absolute right-4 top-4 z-10 max-w-[calc(100%-2rem)] rotate-2 rounded-xl bg-[#C5A059] px-4 py-2.5 text-xs font-bold leading-snug text-[#1E212B] shadow-lg sm:right-6 sm:top-6 sm:px-5 sm:py-3 sm:text-sm">
                Sem jargão técnico. Sem treinamento longo.
              </div>
            </div>
          </div>
        </section>

        {/* 5. Seção Solução Interativa com Abas */}
        <section className="bg-[#1E212B] py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059]">
                02 / A SOLUÇÃO
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#F8F9FA] sm:text-4xl lg:text-[44px]">
                Cada tela mostra só o que você precisa decidir agora.
              </h2>
            </div>

            <SolutionTabs />
          </div>
        </section>

        {/* 6. Seção Quebra de Objeções Full-Bleed */}
        <section className="bg-[#C5A059] py-20 text-[#1E212B] sm:py-24 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1E212B]/80">
                03 / SEM FRICÇÃO
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#1E212B] sm:text-4xl lg:text-[46px]">
                Sem dor de cabeça para começar.
              </h2>
            </div>

            <div className="mt-12 divide-y divide-[#1E212B]/20 border-y border-[#1E212B]/20">
              {OBJECTIONS.map((item) => (
                <div
                  key={item.number}
                  className="grid gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-8 md:py-10"
                >
                  <span className="text-sm font-bold tracking-[0.18em] text-[#1E212B]/80 tabular-nums md:col-span-1">
                    {item.number}
                  </span>
                  <h3 className="text-xl font-bold tracking-tight text-[#1E212B] sm:text-2xl md:col-span-4">
                    {item.title}
                  </h3>
                  <p className="text-base leading-relaxed text-[#1E212B]/90 md:col-span-7 md:text-lg">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Seção de Preços — Opção B2 */}
        <section
          id="precos"
          className="bg-[#1E212B] py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059]">
                04 / PLANOS
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#F8F9FA] sm:text-4xl lg:text-[44px]">
                Preço simples. Sem surpresas.
              </h2>
            </div>

            <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2 md:items-stretch">
              {/* Card 1 — Plano Mensal */}
              <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#15171F] p-7 sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold text-[#F8F9FA]">
                      Plano Mensal
                    </h3>
                    <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-[#E5E7EB]">
                      Flexível
                    </span>
                  </div>

                  <div className="mt-7">
                    <p className="text-4xl font-bold tracking-tight text-[#F8F9FA] tabular-nums sm:text-[44px]">
                      R$ 29,98
                      <span className="ml-1 text-base font-medium text-[#9CA3AF]">
                        /mês
                      </span>
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#E5E7EB] tabular-nums">
                      Total de R$ 359,76 por ano
                    </p>
                    <p className="mt-1 text-sm text-[#9CA3AF]">
                      Cobrança mensal, sem fidelidade
                    </p>
                  </div>

                  <ul className="mt-7 space-y-3 border-t border-white/10 pt-7">
                    {PLAN_BENEFITS.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-center gap-3 text-sm text-[#E5E7EB]"
                      >
                        <span
                          aria-hidden="true"
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/20 text-[11px] font-bold text-[#C5A059]"
                        >
                          ✓
                        </span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Link
                    href="/cadastro?plano=mensal"
                    className="inline-flex w-full items-center justify-center rounded-full border border-white/20 bg-white/[0.05] px-6 py-3.5 text-sm font-semibold text-[#F8F9FA] transition-colors duration-150 hover:border-[#C5A059] hover:text-[#C5A059] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] focus-visible:ring-offset-2 focus-visible:ring-offset-[#15171F]"
                  >
                    Criar conta
                  </Link>
                </div>
              </article>

              {/* Card 2 — Plano Anual (Destaque) */}
              <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C5A059] bg-[#15171F] shadow-[0_0_40px_rgba(197,160,89,0.12)]">
                <div className="bg-[#C5A059] px-6 py-2 text-center text-xs font-bold uppercase tracking-[0.12em] text-[#1E212B] tabular-nums">
                  Mais vantajoso • 37% OFF
                </div>

                <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                  <div>
                    <h3 className="text-xl font-bold text-[#F8F9FA]">
                      Plano Anual
                    </h3>

                    <div className="mt-7">
                      <p className="text-4xl font-bold tracking-tight text-[#F8F9FA] tabular-nums sm:text-[44px]">
                        R$ 19,00
                        <span className="ml-1 text-base font-medium text-[#9CA3AF]">
                          /mês
                        </span>
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#E5E7EB] tabular-nums">
                        Total de R$ 228,00 por ano
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#C5A059] tabular-nums">
                        Economize R$ 131,76/ano (R$ 10,98/mês de desconto)
                      </p>
                    </div>

                    <ul className="mt-7 space-y-3 border-t border-white/10 pt-7">
                      {PLAN_BENEFITS.map((benefit) => (
                        <li
                          key={benefit}
                          className="flex items-center gap-3 text-sm text-[#E5E7EB]"
                        >
                          <span
                            aria-hidden="true"
                            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C5A059] text-[11px] font-bold text-[#1E212B]"
                          >
                            ✓
                          </span>
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <GoldCta
                      href="/cadastro?plano=anual"
                      className="w-full py-3.5 focus-visible:ring-offset-[#15171F]"
                    />
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 8. FAQ em 2 Colunas */}
        <section className="border-t border-white/10 bg-[#1E212B] py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059]">
                  05 / DÚVIDAS
                </p>
                <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#F8F9FA] sm:text-4xl">
                  Perguntas diretas. Respostas claras.
                </h2>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <FaqAccordion />
              </div>
            </div>
          </div>
        </section>

        {/* 9. Banner CTA Final */}
        <section className="bg-[#1E212B] px-4 pb-12 pt-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl rounded-3xl bg-[#C5A059] p-10 text-[#1E212B] md:p-16">
            <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <h2 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-[#1E212B] sm:text-4xl lg:text-[42px]">
                Veja seu estoque bater com a prateleira hoje mesmo.
              </h2>
              <Link
                href="/cadastro"
                className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#1E212B] px-8 py-4 text-base font-semibold text-[#F8F9FA] transition-colors duration-150 hover:bg-[#15171F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E212B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#C5A059]"
              >
                Criar conta
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Rodapé Monumental */}
      <footer className="overflow-hidden bg-[#1E212B] pt-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-[#C4C8D4] sm:text-left">
            Nivela — Controle de estoque para pequenas lojas físicas
          </p>
        </div>

        <div
          aria-hidden="true"
          className="mt-6 select-none overflow-hidden text-center leading-[0.82]"
        >
          <span className="block whitespace-nowrap text-[22vw] font-bold tracking-tighter text-white/[0.04] lg:text-[21vw]">
            NIVELA
          </span>
        </div>
      </footer>
    </div>
  );
}
