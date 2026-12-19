"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  FilterPopover,
  Input,
  KpiCard,
  Modal,
  SearchBar,
  Select,
  TableEmptyRow,
  TableLoadingRows,
  TableShell,
  useToast,
} from "@/components/ui";
import { useInventory } from "@/components/providers/InventoryProvider";
import {
  formatBRL,
  getCriticalityWeight,
  getStockStatus,
} from "@/lib/formatters";
import { Product } from "@/lib/types";

type SortField =
  | "criticality"
  | "sku"
  | "descricao"
  | "categoria"
  | "saldo_atual"
  | "estoque_minimo"
  | "custo_unitario"
  | "total";

export default function EstoquePage() {
  const router = useRouter();
  const { products, suppliers, loading, createMovement, updateMinStock } =
    useInventory();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ field: SortField; asc: boolean }>({
    field: "criticality",
    asc: true,
  });

  const [menuProduct, setMenuProduct] = useState<Product | null>(null);

  // Adjust modal
  const [adjustProd, setAdjustProd] = useState<Product | null>(null);
  const [adjType, setAdjType] = useState<"Entrada" | "Saída">("Entrada");
  const [adjQty, setAdjQty] = useState("");
  const [adjReason, setAdjReason] = useState("");
  const [adjErrors, setAdjErrors] = useState<{ qty?: string; reason?: string }>(
    {}
  );

  // Min stock modal
  const [minProd, setMinProd] = useState<Product | null>(null);
  const [minQty, setMinQty] = useState("");
  const [minError, setMinError] = useState("");

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "Ativo"),
    [products]
  );

  const kpis = useMemo(() => {
    let totalValue = 0;
    let normal = 0;
    let low = 0;
    let zero = 0;
    for (const p of activeProducts) {
      totalValue += p.saldo_atual * p.custo_unitario;
      const st = getStockStatus(p.saldo_atual, p.estoque_minimo);
      if (st === "Normal") normal++;
      else if (st === "Estoque baixo") low++;
      else zero++;
    }
    return { totalValue, normal, low, zero };
  }, [activeProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeProducts
      .map((p) => ({
        ...p,
        stockStatus: getStockStatus(p.saldo_atual, p.estoque_minimo),
        totalValue: p.saldo_atual * p.custo_unitario,
      }))
      .filter((p) => {
        if (statusFilter !== "all" && p.stockStatus !== statusFilter)
          return false;
        if (categoryFilter !== "all" && p.categoria !== categoryFilter)
          return false;
        if (supplierFilter !== "all" && p.fornecedor_id !== supplierFilter)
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
      .sort((a, b) => {
        if (sort.field === "criticality") {
          const diff =
            getCriticalityWeight(a.stockStatus) -
            getCriticalityWeight(b.stockStatus);
          if (diff !== 0) return sort.asc ? diff : -diff;
          return a.sku.localeCompare(b.sku, "pt-BR");
        }
        if (sort.field === "total") {
          return sort.asc
            ? a.totalValue - b.totalValue
            : b.totalValue - a.totalValue;
        }
        const av = a[sort.field];
        const bv = b[sort.field];
        if (typeof av === "number" && typeof bv === "number") {
          return sort.asc ? av - bv : bv - av;
        }
        return sort.asc
          ? String(av).localeCompare(String(bv), "pt-BR")
          : String(bv).localeCompare(String(av), "pt-BR");
      });
  }, [
    activeProducts,
    search,
    statusFilter,
    categoryFilter,
    supplierFilter,
    sort,
  ]);

  const visible = filtered.slice(0, pageSize);

  const handleSort = (field: SortField) => {
    setSort((prev) =>
      prev.field === field
        ? { field, asc: !prev.asc }
        : { field, asc: true }
    );
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustProd) return;
    const errs: { qty?: string; reason?: string } = {};
    const qtyNum = Number(adjQty);
    if (!adjQty || !Number.isInteger(qtyNum) || qtyNum <= 0) {
      errs.qty = "Informe uma quantidade inteira positiva.";
    }
    if (!adjReason.trim()) {
      errs.reason = "O motivo é obrigatório e será gravado em Movimentações.";
    }
    setAdjErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const res = await createMovement({
      tipo: "Ajuste",
      sinal: adjType === "Entrada" ? "+" : "-",
      mercadoria_id: adjustProd.id,
      quantidade: qtyNum,
      motivo: adjReason.trim(),
    });
    if (!res.ok) {
      showToast(res.error || "Erro ao ajustar estoque.", "error");
      return;
    }
    showToast(
      `Ajuste registrado para ${adjustProd.sku} e gravado em Movimentações.`,
      "success"
    );
    setAdjustProd(null);
  };

  const handleMinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!minProd) return;
    const val = Number(minQty);
    if (minQty === "" || !Number.isInteger(val) || val < 0) {
      setMinError("Informe um valor igual ou maior que zero.");
      return;
    }
    await updateMinStock(minProd.id, val);
    showToast(
      `Estoque mínimo de ${minProd.sku} atualizado para ${val}.`,
      "success"
    );
    setMinProd(null);
  };

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-background">
            Estoque
          </h1>
          <p className="font-body text-body-md text-muted">
            Visão operacional e financeira do inventário em tempo real, ordenada
            por criticidade.
          </p>
        </div>

        <Button
          variant="secondary"
          icon="priority_high"
          onClick={() => {
            setSort({ field: "criticality", asc: true });
            showToast("Ordenação redefinida por criticidade.", "success");
          }}
        >
          Ordenar por criticidade
        </Button>
      </header>

      <section
        aria-label="Resumo financeiro e operacional do estoque"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-sm items-stretch"
      >
        <KpiCard
          title="Valor em estoque"
          value={formatBRL(kpis.totalValue)}
          icon="payments"
          footer={
            <span className="font-body text-body-sm text-muted">
              Saldo atual × Custo unitário
            </span>
          }
        />
        <KpiCard
          title="Itens normais"
          value={kpis.normal}
          icon="check_circle"
          iconColorClass="text-success"
          valueColorClass="text-success"
          footer={
            <span className="font-body text-body-sm text-muted">
              Acima do estoque mínimo
            </span>
          }
        />
        <KpiCard
          title="Estoque baixo"
          value={kpis.low}
          icon="warning"
          iconColorClass="text-warning"
          valueColorClass="text-warning"
          footer={
            <span className="font-body text-body-sm text-muted">
              Saldo &gt; 0 e ≤ mínimo
            </span>
          }
        />
        <KpiCard
          title="Sem estoque"
          value={kpis.zero}
          icon="error"
          iconColorClass="text-error"
          valueColorClass="text-error"
          footer={
            <span className="font-body text-body-sm text-muted">
              Saldo atual = 0
            </span>
          }
        />
      </section>

      <section
        aria-label="Listagem do inventário"
        className="flex flex-col gap-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por SKU ou descrição..."
            ariaLabel="Buscar por SKU ou descrição"
          />

          <FilterPopover
            title="Filtros de estoque"
            onReset={() => {
              setSearch("");
              setStatusFilter("all");
              setCategoryFilter("all");
              setSupplierFilter("all");
            }}
          >
            <Select
              id="stock-filter-status"
              label="Status do estoque"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos os status</option>
              <option value="Sem estoque">Sem estoque</option>
              <option value="Estoque baixo">Estoque baixo</option>
              <option value="Normal">Normal</option>
            </Select>
            <Select
              id="stock-filter-cat"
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
            <Select
              id="stock-filter-sup"
              label="Fornecedor"
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
            >
              <option value="all">Todos os fornecedores</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome_fantasia || s.razao_social}
                </option>
              ))}
            </Select>
          </FilterPopover>
        </div>

        <TableShell
          countText={`Mostrando ${visible.length} de ${filtered.length} mercadorias`}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
        >
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-header border-b border-border">
              <tr>
                <th
                  onClick={() => handleSort("sku")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  SKU
                </th>
                <th
                  onClick={() => handleSort("descricao")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Descrição
                </th>
                <th
                  onClick={() => handleSort("categoria")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Categoria
                </th>
                <th
                  onClick={() => handleSort("saldo_atual")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Saldo atual
                </th>
                <th
                  onClick={() => handleSort("estoque_minimo")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Estoque mínimo
                </th>
                <th
                  onClick={() => handleSort("custo_unitario")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Custo unitário
                </th>
                <th
                  onClick={() => handleSort("total")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Valor total em estoque
                </th>
                <th
                  onClick={() => handleSort("criticality")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Status do estoque
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {loading ? (
                <TableLoadingRows colSpan={9} />
              ) : visible.length === 0 ? (
                <TableEmptyRow colSpan={9} />
              ) : (
                visible.map((item) => (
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
                          : item.stockStatus === "Estoque baixo"
                            ? "text-warning"
                            : "text-on-surface"
                      }`}
                    >
                      {item.saldo_atual}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-muted text-right tabular-nums whitespace-nowrap">
                      {item.estoque_minimo}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-muted text-right tabular-nums whitespace-nowrap">
                      {formatBRL(item.custo_unitario)}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                      {formatBRL(item.totalValue)}
                    </td>
                    <td className="px-sm py-sm whitespace-nowrap">
                      <Badge
                        variant={
                          item.stockStatus === "Sem estoque"
                            ? "error"
                            : item.stockStatus === "Estoque baixo"
                              ? "warning"
                              : "success"
                        }
                      >
                        {item.stockStatus}
                      </Badge>
                    </td>
                    <td className="px-sm py-sm text-right whitespace-nowrap relative">
                      <Button
                        variant="icon"
                        icon="more_vert"
                        aria-label={`Ações para ${item.sku}`}
                        onClick={() =>
                          setMenuProduct((cur) =>
                            cur?.id === item.id ? null : item
                          )
                        }
                      />
                      {menuProduct?.id === item.id && (
                        <div className="absolute right-sm top-12 z-30 w-56 bg-surface border border-border rounded-lg py-xs shadow-xl flex flex-col text-left">
                          <button
                            type="button"
                            onClick={() => {
                              setAdjustProd(item);
                              setAdjType("Entrada");
                              setAdjQty("");
                              setAdjReason("");
                              setAdjErrors({});
                              setMenuProduct(null);
                            }}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-on-surface hover:bg-surface-header flex items-center gap-xs cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px] text-primary"
                              aria-hidden="true"
                            >
                              tune
                            </span>
                            <span>Ajustar estoque</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMinProd(item);
                              setMinQty(String(item.estoque_minimo));
                              setMinError("");
                              setMenuProduct(null);
                            }}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-on-surface hover:bg-surface-header flex items-center gap-xs cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px] text-warning"
                              aria-hidden="true"
                            >
                              notifications_active
                            </span>
                            <span>Definir estoque mínimo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuProduct(null);
                              router.push(`/movimentacoes?sku=${item.sku}`);
                            }}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-muted hover:text-on-surface hover:bg-surface-header flex items-center gap-xs cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px]"
                              aria-hidden="true"
                            >
                              history
                            </span>
                            <span>Ver movimentações</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableShell>
      </section>

      {/* Adjust Stock Modal */}
      <Modal
        open={!!adjustProd}
        onClose={() => setAdjustProd(null)}
        title="Ajustar estoque"
        subtitle={
          adjustProd ? `${adjustProd.sku} — ${adjustProd.descricao}` : undefined
        }
      >
        <form onSubmit={handleAdjustSubmit} className="flex flex-col gap-sm">
          <div className="flex items-center justify-between bg-background border border-border rounded px-sm py-xs">
            <span className="font-body text-body-sm text-muted">
              Saldo atual disponível:
            </span>
            <span className="font-label text-label-lg text-on-surface tabular-nums">
              {adjustProd?.saldo_atual ?? 0}
            </span>
          </div>

          <Select
            id="adj-type"
            label="Tipo de ajuste"
            value={adjType}
            onChange={(e) =>
              setAdjType(e.target.value as "Entrada" | "Saída")
            }
          >
            <option value="Entrada">Entrada (+)</option>
            <option value="Saída">Saída (-)</option>
          </Select>

          <Input
            id="adj-qty"
            label="Quantidade"
            type="number"
            min={1}
            placeholder="Ex.: 10"
            value={adjQty}
            onChange={(e) => setAdjQty(e.target.value)}
            error={adjErrors.qty}
            className="tabular-nums"
          />

          <Input
            id="adj-reason"
            label="Motivo obrigatório"
            type="text"
            placeholder="Ex.: avaria, perda, bonificação, ajuste de inventário..."
            value={adjReason}
            onChange={(e) => setAdjReason(e.target.value)}
            error={adjErrors.reason}
          />

          <footer className="flex items-center justify-end gap-sm pt-sm border-t border-border/40">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAdjustProd(null)}
            >
              Cancelar
            </Button>
            <Button type="submit">Confirmar ajuste</Button>
          </footer>
        </form>
      </Modal>

      {/* Min Stock Modal */}
      <Modal
        open={!!minProd}
        onClose={() => setMinProd(null)}
        title="Definir estoque mínimo"
        subtitle={
          minProd ? `${minProd.sku} — ${minProd.descricao}` : undefined
        }
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleMinSubmit} className="flex flex-col gap-sm">
          <Input
            id="min-qty-input"
            label="Novo estoque mínimo"
            type="number"
            min={0}
            value={minQty}
            onChange={(e) => setMinQty(e.target.value)}
            error={minError}
            className="tabular-nums"
          />
          <footer className="flex items-center justify-end gap-sm pt-sm border-t border-border/40">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setMinProd(null)}
            >
              Cancelar
            </Button>
            <Button type="submit">Salvar mínimo</Button>
          </footer>
        </form>
      </Modal>
    </>
  );
}
