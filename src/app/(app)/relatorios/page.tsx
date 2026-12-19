"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  FilterPopover,
  KpiCard,
  Select,
  TableEmptyRow,
  TableShell,
  useToast,
} from "@/components/ui";
import { useInventory } from "@/components/providers/InventoryProvider";
import {
  formatBRL,
  formatDateTimeBR,
  getStockStatus,
} from "@/lib/formatters";

type ReportId =
  | "posicao-estoque"
  | "itens-criticos"
  | "historico-movimentacoes"
  | "resumo-fornecedor";

export default function RelatoriosPage() {
  const { products, movements, suppliers } = useInventory();
  const { showToast } = useToast();

  const [activeReport, setActiveReport] = useState<ReportId | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [todaySlug, setTodaySlug] = useState("2026-12-09");

  useEffect(() => {
    setTodaySlug(new Date().toISOString().slice(0, 10));
  }, []);

  const reportCards: {
    id: ReportId;
    title: string;
    desc: string;
    icon: string;
    badgeBg: string;
    filePrefix: string;
  }[] = [
    {
      id: "posicao-estoque",
      title: "1. Posição de estoque",
      desc: "Saldo atual, custo unitário e valor total em estoque por mercadoria, com totalizador financeiro geral.",
      icon: "inventory_2",
      badgeBg: "bg-primary/15 text-primary border border-primary/30",
      filePrefix: `nivela_posicao-estoque_${todaySlug}`,
    },
    {
      id: "itens-criticos",
      title: "2. Itens críticos",
      desc: "Lista pré-filtrada de mercadorias Sem estoque e Estoque baixo para planejamento imediato de reposição.",
      icon: "warning",
      badgeBg: "bg-warning/15 text-warning border border-warning/30",
      filePrefix: `nivela_itens-criticos_${todaySlug}`,
    },
    {
      id: "historico-movimentacoes",
      title: "3. Histórico de movimentações",
      desc: "Consolidação auditável de entradas, saídas e ajustes no período selecionado, com totalizadores por tipo.",
      icon: "swap_horiz",
      badgeBg: "bg-success/15 text-success border border-success/30",
      filePrefix: `nivela_historico-movimentacoes_${todaySlug}`,
    },
    {
      id: "resumo-fornecedor",
      title: "4. Resumo por fornecedor",
      desc: "Agrupamento por fornecedor com quantidade de mercadorias vinculadas e valor total imobilizado em estoque.",
      icon: "local_shipping",
      badgeBg: "bg-primary/15 text-primary border border-primary/30",
      filePrefix: `nivela_resumo-fornecedor_${todaySlug}`,
    },
  ];

  const reportData = useMemo(() => {
    const activeProds = products.filter((p) => p.status === "Ativo");
    if (activeReport === "posicao-estoque") {
      const rows = activeProds.filter(
        (p) => categoryFilter === "all" || p.categoria === categoryFilter
      );
      const totalVal = rows.reduce(
        (a, r) => a + r.saldo_atual * r.custo_unitario,
        0
      );
      const totalUnits = rows.reduce((a, r) => a + r.saldo_atual, 0);
      return {
        title: "1. Posição de estoque",
        subtitle:
          "Saldo atual, custo unitário e valor total em estoque por mercadoria.",
        kpis: [
          { label: "SKUs listados", value: rows.length, icon: "qr_code_2" },
          { label: "Total de unidades", value: totalUnits, icon: "inventory" },
          {
            label: "Valor imobilizado",
            value: formatBRL(totalVal),
            icon: "payments",
          },
        ],
        headers: [
          "SKU",
          "Descrição",
          "Categoria",
          "Saldo atual",
          "Custo unitário",
          "Valor total em estoque",
        ],
        csvRows: rows.map((r) => [
          r.sku,
          r.descricao,
          r.categoria,
          String(r.saldo_atual),
          r.custo_unitario.toFixed(2),
          (r.saldo_atual * r.custo_unitario).toFixed(2),
        ]),
        rows,
      };
    }

    if (activeReport === "itens-criticos") {
      const rows = activeProds
        .map((p) => ({
          ...p,
          stockStatus: getStockStatus(p.saldo_atual, p.estoque_minimo),
        }))
        .filter((p) => p.stockStatus !== "Normal")
        .filter(
          (p) => categoryFilter === "all" || p.categoria === categoryFilter
        );
      const zeroCount = rows.filter(
        (r) => r.stockStatus === "Sem estoque"
      ).length;
      const lowCount = rows.filter(
        (r) => r.stockStatus === "Estoque baixo"
      ).length;
      return {
        title: "2. Itens críticos",
        subtitle:
          "Lista pré-filtrada de mercadorias Sem estoque e Estoque baixo para reposição.",
        kpis: [
          { label: "Total críticos", value: rows.length, icon: "warning" },
          { label: "Sem estoque", value: zeroCount, icon: "error" },
          { label: "Estoque baixo", value: lowCount, icon: "priority_high" },
        ],
        headers: [
          "SKU",
          "Descrição",
          "Categoria",
          "Saldo atual",
          "Estoque mínimo",
          "Status",
        ],
        csvRows: rows.map((r) => [
          r.sku,
          r.descricao,
          r.categoria,
          String(r.saldo_atual),
          String(r.estoque_minimo),
          r.stockStatus,
        ]),
        rows,
      };
    }

    if (activeReport === "historico-movimentacoes") {
      const rows = movements.filter(
        (m) => categoryFilter === "all" || m.categoria === categoryFilter
      );
      const inSum = rows
        .filter((r) => r.sinal === "+")
        .reduce((a, r) => a + r.quantidade, 0);
      const outSum = rows
        .filter((r) => r.sinal === "-")
        .reduce((a, r) => a + r.quantidade, 0);
      return {
        title: "3. Histórico de movimentações",
        subtitle:
          "Consolidação de entradas, saídas e ajustes no período selecionado.",
        kpis: [
          { label: "Registros", value: rows.length, icon: "history" },
          { label: "Entradas", value: `+${inSum}`, icon: "south_west" },
          { label: "Saídas", value: `-${outSum}`, icon: "north_east" },
        ],
        headers: [
          "Data/Hora",
          "Tipo",
          "SKU",
          "Descrição",
          "Quantidade",
          "Usuário",
        ],
        csvRows: rows.map((r) => [
          formatDateTimeBR(r.created_at),
          r.tipo,
          r.sku,
          r.descricao,
          `${r.sinal}${r.quantidade}`,
          r.usuario_nome,
        ]),
        rows,
      };
    }

    if (activeReport === "resumo-fornecedor") {
      const rows = suppliers.map((s) => {
        const prods = activeProds.filter((p) => p.fornecedor_id === s.id);
        const totalVal = prods.reduce(
          (a, p) => a + p.saldo_atual * p.custo_unitario,
          0
        );
        return {
          ...s,
          prodCount: prods.length,
          totalVal,
        };
      });
      const grandTotal = rows.reduce((a, r) => a + r.totalVal, 0);
      return {
        title: "4. Resumo por fornecedor",
        subtitle:
          "Agrupamento por fornecedor com mercadorias vinculadas e valor total imobilizado.",
        kpis: [
          {
            label: "Fornecedores",
            value: rows.length,
            icon: "local_shipping",
          },
          {
            label: "Ativos",
            value: rows.filter((r) => r.status === "Ativo").length,
            icon: "check_circle",
          },
          {
            label: "Valor total",
            value: formatBRL(grandTotal),
            icon: "payments",
          },
        ],
        headers: [
          "Fornecedor",
          "CNPJ",
          "Mercadorias",
          "Valor imobilizado",
          "Status",
        ],
        csvRows: rows.map((r) => [
          r.razao_social,
          r.cnpj,
          String(r.prodCount),
          r.totalVal.toFixed(2),
          r.status,
        ]),
        rows,
      };
    }

    return null;
  }, [activeReport, products, movements, suppliers, categoryFilter]);

  const exportCSV = () => {
    if (!reportData) return;
    const csvLines = [
      reportData.headers.join(";"),
      ...reportData.csvRows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")
      ),
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nivela_${activeReport}_${todaySlug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Arquivo CSV exportado com os filtros aplicados.", "success");
  };

  const exportPDF = () => {
    window.print();
    showToast("Impressão / PDF iniciado.", "success");
  };

  if (!activeReport || !reportData) {
    return (
      <div className="flex flex-col gap-md">
        <header className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-background">
            Relatórios
          </h1>
          <p className="font-body text-body-md text-muted">
            Central analítica com pré-visualização interativa e exportação em
            CSV e PDF fiel aos filtros aplicados.
          </p>
        </header>

        <section
          aria-label="Modelos de relatório"
          className="grid grid-cols-1 md:grid-cols-2 gap-md items-stretch"
        >
          {reportCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setCategoryFilter("all");
                setActiveReport(card.id);
              }}
              className="text-left bg-surface border border-border rounded-lg p-md flex flex-col justify-between gap-sm h-full transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <div className="flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-sm">
                  <span
                    className={`inline-flex items-center justify-center w-10 h-10 rounded ${card.badgeBg}`}
                  >
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      {card.icon}
                    </span>
                  </span>
                  <span className="font-label text-label-sm text-primary">
                    Abrir pré-visualização →
                  </span>
                </div>
                <h2 className="font-title text-title-md text-on-surface pt-xs">
                  {card.title}
                </h2>
                <p className="font-body text-body-md text-muted">{card.desc}</p>
              </div>
              <div className="pt-sm border-t border-border/40 flex flex-col gap-xs">
                <span className="font-label text-label-sm text-muted">
                  Arquivo padrão
                </span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {card.filePrefix}
                </span>
              </div>
            </button>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-md">
      <header className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex items-center gap-sm">
          <Button
            variant="secondary"
            icon="arrow_back"
            onClick={() => setActiveReport(null)}
          >
            Voltar
          </Button>
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg text-on-background">
              {reportData.title}
            </h1>
            <p className="font-body text-body-sm text-muted">
              {reportData.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-sm">
          <Button
            variant="secondary"
            icon="table_view"
            disabled={reportData.rows.length === 0}
            onClick={exportCSV}
          >
            Exportar CSV
          </Button>
          <Button
            variant="primary"
            icon="picture_as_pdf"
            disabled={reportData.rows.length === 0}
            onClick={exportPDF}
          >
            Exportar PDF
          </Button>
        </div>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-sm items-stretch">
        {reportData.kpis.map((k) => (
          <KpiCard key={k.label} title={k.label} value={k.value} icon={k.icon} />
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="font-body text-body-sm text-muted">
          Filtros ativos:{" "}
          {categoryFilter === "all" ? "Todos os registros" : categoryFilter}
        </span>

        {activeReport !== "resumo-fornecedor" && (
          <FilterPopover
            title="Filtrar pré-visualização"
            onReset={() => setCategoryFilter("all")}
          >
            <Select
              id="rep-cat-filter"
              label="Categoria"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">Todas</option>
              <option value="Automação">Automação</option>
              <option value="Elétrica">Elétrica</option>
              <option value="Hidráulica">Hidráulica</option>
              <option value="Pneumática">Pneumática</option>
            </Select>
          </FilterPopover>
        )}
      </div>

      <TableShell
        countText={`Mostrando ${reportData.rows.length} registro(s)`}
        footerRight={
          <span className="font-body text-body-sm text-muted">
            Exportação respeita integralmente os filtros aplicados
          </span>
        }
      >
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-header border-b border-border">
            <tr>
              {reportData.headers.map((h) => (
                <th
                  key={h}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {reportData.rows.length === 0 ? (
              <TableEmptyRow colSpan={reportData.headers.length} />
            ) : (
              reportData.csvRows.map((row, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-surface-header/60 transition-colors"
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-sm py-sm font-body text-body-sm text-on-surface"
                    >
                      {activeReport === "itens-criticos" && cIdx === 5 ? (
                        <Badge
                          variant={cell === "Sem estoque" ? "error" : "warning"}
                        >
                          {cell}
                        </Badge>
                      ) : activeReport === "resumo-fornecedor" &&
                        cIdx === 4 ? (
                        <Badge variant={cell === "Ativo" ? "success" : "muted"}>
                          {cell}
                        </Badge>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableShell>
    </div>
  );
}
