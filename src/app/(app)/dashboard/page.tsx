"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  FilterPopover,
  KpiCard,
  SearchBar,
  Select,
  SurfaceCard,
  TableEmptyRow,
  TableLoadingRows,
  TableShell,
  useToast,
} from "@/components/ui";
import { MovementModal } from "@/components/modals/MovementModal";
import { useInventory } from "@/components/providers/InventoryProvider";
import {
  formatBRL,
  getCriticalityWeight,
  getStockStatus,
} from "@/lib/formatters";

export default function DashboardPage() {
  const { products, suppliers, movements, loading, refreshAll } =
    useInventory();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "Ativo"),
    [products]
  );

  const metrics = useMemo(() => {
    let totalValue = 0;
    let normalCount = 0;
    let lowCount = 0;
    let zeroCount = 0;

    for (const p of activeProducts) {
      totalValue += p.saldo_atual * p.custo_unitario;
      const st = getStockStatus(p.saldo_atual, p.estoque_minimo);
      if (st === "Normal") normalCount++;
      else if (st === "Estoque baixo") lowCount++;
      else zeroCount++;
    }

    const activeSuppliers = suppliers.filter((s) => s.status === "Ativo").length;
    const totalActive = activeProducts.length || 1;

    return {
      totalValue,
      activeCount: activeProducts.length,
      normalCount,
      lowCount,
      zeroCount,
      activeSuppliers,
      normalPct: ((normalCount / totalActive) * 100).toFixed(1),
      lowPct: ((lowCount / totalActive) * 100).toFixed(1),
      zeroPct: ((zeroCount / totalActive) * 100).toFixed(1),
    };
  }, [activeProducts, suppliers]);

  // 7-day movement summary
  const flowSummary = useMemo(() => {
    const inTotal = movements
      .filter((m) => m.tipo === "Entrada" && !m.estornado)
      .reduce((acc, m) => acc + m.quantidade, 0);
    const outTotal = movements
      .filter((m) => m.tipo === "Saída" && !m.estornado)
      .reduce((acc, m) => acc + m.quantidade, 0);
    const adjCount = movements.filter((m) => m.tipo === "Ajuste").length;

    const days: { label: string; inQty: number; outQty: number }[] = [];
    if (today) {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        const label =
          i === 0
            ? "Hoje"
            : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
        const dayMovs = movements.filter((m) => m.created_at.startsWith(key));
        const dayIn = dayMovs
          .filter((m) => m.sinal === "+")
          .reduce((a, m) => a + m.quantidade, 0);
        const dayOut = dayMovs
          .filter((m) => m.sinal === "-")
          .reduce((a, m) => a + m.quantidade, 0);
        days.push({ label, inQty: dayIn, outQty: dayOut });
      }
    }

    const maxVal = Math.max(
      1,
      ...days.map((d) => Math.max(d.inQty, d.outQty))
    );

    return { inTotal, outTotal, adjCount, days, maxVal };
  }, [movements, today]);

  const criticalItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeProducts
      .map((p) => ({
        ...p,
        stockStatus: getStockStatus(p.saldo_atual, p.estoque_minimo),
      }))
      .filter((p) => p.stockStatus !== "Normal")
      .filter((p) => {
        if (statusFilter !== "all" && p.stockStatus !== statusFilter)
          return false;
        if (categoryFilter !== "all" && p.categoria !== categoryFilter)
          return false;
        if (
          q &&
          !p.sku.toLowerCase().includes(q) &&
          !p.descricao.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          getCriticalityWeight(a.stockStatus) -
          getCriticalityWeight(b.stockStatus)
      );
  }, [activeProducts, search, statusFilter, categoryFilter]);

  const visibleItems = criticalItems.slice(0, pageSize);

  const handleRefresh = async () => {
    await refreshAll();
    showToast("Posição de estoque atualizada em tempo real.", "success");
  };

  const openMovementFor = (productId = "") => {
    setSelectedProductId(productId);
    setModalOpen(true);
  };

  return (
    <>
      {/* Top Header */}
      <header className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-background">
            Dashboard
          </h1>
          <p className="font-body text-body-md text-muted">
            Posição consolidada do inventário, criticidade e fluxo de
            movimentações.
          </p>
        </div>

        <div className="flex items-center gap-sm">
          <Button
            variant="secondary"
            icon="refresh"
            loading={loading}
            onClick={handleRefresh}
          >
            Atualizar saldo
          </Button>
          <Button
            variant="primary"
            icon="add"
            onClick={() => openMovementFor("")}
          >
            Nova movimentação
          </Button>
        </div>
      </header>

      {/* KPI Cards */}
      <section
        aria-label="Indicadores principais"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-sm items-stretch"
      >
        <KpiCard
          title="Valor total em estoque"
          value={formatBRL(metrics.totalValue)}
          icon="payments"
          footer={
            <span className="font-body text-body-sm text-muted">
              Saldo atual × Custo unitário
            </span>
          }
        />
        <KpiCard
          title="SKUs ativos"
          value={metrics.activeCount}
          icon="qr_code_2"
          footer={
            <>
              <span className="font-label text-label-sm text-primary tabular-nums">
                {products.length > 0
                  ? `${((metrics.activeCount / products.length) * 100).toFixed(1)}%`
                  : "0%"}
              </span>
              <span className="font-body text-body-sm text-muted">
                disponíveis para movimentação
              </span>
            </>
          }
        />
        <KpiCard
          title="Estoque baixo"
          value={metrics.lowCount}
          icon="warning"
          iconColorClass="text-warning"
          valueColorClass="text-warning"
          footer={
            <span className="font-body text-body-sm text-muted">
              Saldo igual ou abaixo do mínimo
            </span>
          }
        />
        <KpiCard
          title="Sem estoque"
          value={metrics.zeroCount}
          icon="error"
          iconColorClass="text-error"
          valueColorClass="text-error"
          footer={
            <span className="font-body text-body-sm text-muted">
              Reposição imediata necessária
            </span>
          }
        />
      </section>

      {/* Middle Analytics Row */}
      <section
        aria-label="Resumo operacional"
        className="grid grid-cols-1 xl:grid-cols-3 gap-md items-stretch"
      >
        {/* Fluxo de Movimentações */}
        <SurfaceCard className="xl:col-span-2 flex flex-col justify-between gap-md">
          <header className="flex flex-wrap items-center justify-between gap-sm">
            <div className="flex flex-col gap-xs">
              <h2 className="font-title text-title-md text-on-surface">
                Movimentações nos últimos 7 dias
              </h2>
              <p className="font-body text-body-sm text-muted">
                Volume diário de unidades movimentadas por tipo
              </p>
            </div>
            <div className="flex items-center gap-sm">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-muted">
                <span className="w-2.5 h-2.5 rounded-full bg-success" />
                <span>Entradas ({flowSummary.inTotal})</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-muted">
                <span className="w-2.5 h-2.5 rounded-full bg-error" />
                <span>Saídas ({flowSummary.outTotal})</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-muted">
                <span className="w-2.5 h-2.5 rounded-full bg-warning" />
                <span>Ajustes ({flowSummary.adjCount})</span>
              </span>
            </div>
          </header>

          <div className="grid grid-cols-7 gap-sm items-end h-44 pt-sm border-b border-border/40 pb-xs">
            {flowSummary.days.map((d) => {
              const inH =
                d.inQty > 0
                  ? Math.max(12, Math.round((d.inQty / flowSummary.maxVal) * 100))
                  : 4;
              const outH =
                d.outQty > 0
                  ? Math.max(12, Math.round((d.outQty / flowSummary.maxVal) * 100))
                  : 4;
              return (
                <div
                  key={d.label}
                  className="flex flex-col items-center gap-xs h-full justify-end"
                >
                  <div className="flex items-end gap-1 w-full justify-center h-32">
                    <div
                      className="w-3 bg-success rounded-sm transition-all"
                      style={{ height: `${inH}%` }}
                      title={`Entradas: ${d.inQty}`}
                    />
                    <div
                      className="w-3 bg-error rounded-sm transition-all"
                      style={{ height: `${outH}%` }}
                      title={`Saídas: ${d.outQty}`}
                    />
                  </div>
                  <span
                    className={`font-label text-label-sm tabular-nums ${
                      d.label === "Hoje" ? "text-on-surface" : "text-muted"
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </SurfaceCard>

        {/* Saúde do Estoque */}
        <SurfaceCard className="flex flex-col justify-between gap-md">
          <header className="flex flex-col gap-xs">
            <h2 className="font-title text-title-md text-on-surface">
              Saúde do estoque
            </h2>
            <p className="font-body text-body-sm text-muted">
              Classificação automática dos {metrics.activeCount} SKUs ativos
            </p>
          </header>

          <div className="flex flex-col gap-sm">
            <div className="flex flex-col gap-xs">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface">
                  Normal
                </span>
                <span className="font-label text-label-lg text-success tabular-nums">
                  {metrics.normalCount} ({metrics.normalPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-background rounded-full overflow-hidden">
                <div
                  className="h-full bg-success rounded-full"
                  style={{ width: `${metrics.normalPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface">
                  Estoque baixo
                </span>
                <span className="font-label text-label-lg text-warning tabular-nums">
                  {metrics.lowCount} ({metrics.lowPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-background rounded-full overflow-hidden">
                <div
                  className="h-full bg-warning rounded-full"
                  style={{ width: `${metrics.lowPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface">
                  Sem estoque
                </span>
                <span className="font-label text-label-lg text-error tabular-nums">
                  {metrics.zeroCount} ({metrics.zeroPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-background rounded-full overflow-hidden">
                <div
                  className="h-full bg-error rounded-full"
                  style={{ width: `${metrics.zeroPct}%` }}
                />
              </div>
            </div>
          </div>

          <footer className="pt-sm border-t border-border/40 flex items-center justify-between">
            <span className="font-body text-body-sm text-muted">
              Fornecedores ativos
            </span>
            <span className="font-label text-label-lg text-on-surface tabular-nums">
              {metrics.activeSuppliers}
            </span>
          </footer>
        </SurfaceCard>
      </section>

      {/* Critical Items Table */}
      <section
        aria-label="Itens críticos para reposição"
        className="flex flex-col gap-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <div className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-md text-on-background">
              Itens críticos para reposição
            </h2>
            <p className="font-body text-body-sm text-muted">
              Ordenação padrão por criticidade: Sem estoque → Estoque baixo
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-sm">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Buscar por SKU ou descrição..."
              ariaLabel="Buscar por SKU ou descrição"
              className="w-full sm:w-72"
            />

            <FilterPopover
              title="Filtrar criticidade"
              onReset={() => {
                setSearch("");
                setStatusFilter("all");
                setCategoryFilter("all");
              }}
            >
              <Select
                id="dash-filter-status"
                label="Status do estoque"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Todos os críticos</option>
                <option value="Sem estoque">Sem estoque</option>
                <option value="Estoque baixo">Estoque baixo</option>
              </Select>
              <Select
                id="dash-filter-category"
                label="Categoria"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">Todas as categorias</option>
                <option value="Automação">Automação</option>
                <option value="Elétrica">Elétrica</option>
                <option value="Hidráulica">Hidráulica</option>
                <option value="Pneumática">Pneumática</option>
              </Select>
            </FilterPopover>
          </div>
        </div>

        <TableShell
          countText={`Mostrando ${visibleItems.length} de ${criticalItems.length} itens críticos`}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
        >
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-header border-b border-border">
              <tr>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  SKU
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Descrição
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Categoria
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Saldo atual
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Estoque mínimo
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Valor total
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Status do estoque
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {loading ? (
                <TableLoadingRows colSpan={8} />
              ) : visibleItems.length === 0 ? (
                <TableEmptyRow
                  colSpan={8}
                  icon="check_circle"
                  title="Nenhum item crítico encontrado"
                  description="Todos os itens filtrados estão com saldo normal."
                />
              ) : (
                visibleItems.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors duration-state-change ease-state-change hover:bg-surface-header/60"
                  >
                    <td className="px-sm py-sm font-mono text-mono-md text-on-surface tabular-nums whitespace-nowrap">
                      {item.sku}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-on-surface max-w-xs">
                      <span className="line-clamp-2" title={item.descricao}>
                        {item.descricao}
                      </span>
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-muted whitespace-nowrap">
                      {item.categoria}
                    </td>
                    <td
                      className={`px-sm py-sm font-body text-body-md text-right tabular-nums whitespace-nowrap ${
                        item.stockStatus === "Sem estoque"
                          ? "text-error"
                          : "text-warning"
                      }`}
                    >
                      {item.saldo_atual}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-muted text-right tabular-nums whitespace-nowrap">
                      {item.estoque_minimo}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                      {formatBRL(item.saldo_atual * item.custo_unitario)}
                    </td>
                    <td className="px-sm py-sm whitespace-nowrap">
                      <Badge
                        variant={
                          item.stockStatus === "Sem estoque"
                            ? "error"
                            : "warning"
                        }
                      >
                        {item.stockStatus}
                      </Badge>
                    </td>
                    <td className="px-sm py-sm text-right whitespace-nowrap">
                      <Button
                        variant="icon"
                        icon="more_vert"
                        aria-label={`Lançar movimentação para ${item.sku}`}
                        onClick={() => openMovementFor(item.id)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableShell>
      </section>

      <MovementModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultProductId={selectedProductId}
      />
    </>
  );
}
