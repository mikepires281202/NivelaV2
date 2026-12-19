"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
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
import { formatBRL } from "@/lib/formatters";
import { Category, Product } from "@/lib/types";

type SortField =
  | "sku"
  | "descricao"
  | "categoria"
  | "custo_unitario"
  | "fornecedor_nome"
  | "status";

function MercadoriasContent() {
  const searchParams = useSearchParams();
  const initialSupplierId = searchParams.get("fornecedor") || "all";

  const { products, suppliers, loading, saveProduct, toggleProductStatus } =
    useInventory();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState(initialSupplierId);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ field: SortField; asc: boolean }>({
    field: "sku",
    asc: true,
  });

  // Row menu state
  const [menuProduct, setMenuProduct] = useState<Product | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [sku, setSku] = useState("");
  const [cost, setCost] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState<Category>("Automação");
  const [supplierId, setSupplierId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    sku?: string;
    cost?: string;
    desc?: string;
  }>({});

  const activeSuppliers = useMemo(
    () => suppliers.filter((s) => s.status === "Ativo"),
    [suppliers]
  );

  const selectedSupplierBanner = useMemo(() => {
    if (supplierFilter === "all") return null;
    const found = suppliers.find((s) => s.id === supplierFilter);
    return found ? found.nome_fantasia || found.razao_social : null;
  }, [supplierFilter, suppliers]);

  const kpis = useMemo(() => {
    const active = products.filter((p) => p.status === "Ativo").length;
    const inactive = products.filter((p) => p.status === "Desativado").length;
    const categories = new Set(products.map((p) => p.categoria)).size;
    return { total: products.length, active, inactive, categories };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...products]
      .filter((p) => {
        if (statusFilter !== "all" && p.status !== statusFilter) return false;
        if (categoryFilter !== "all" && p.categoria !== categoryFilter)
          return false;
        if (supplierFilter !== "all" && p.fornecedor_id !== supplierFilter)
          return false;
        if (
          q &&
          !p.sku.toLowerCase().includes(q) &&
          !p.descricao.toLowerCase().includes(q) &&
          !(p.fornecedor_nome || "").toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const av = a[sort.field] ?? "";
        const bv = b[sort.field] ?? "";
        if (typeof av === "number" && typeof bv === "number") {
          return sort.asc ? av - bv : bv - av;
        }
        return sort.asc
          ? String(av).localeCompare(String(bv), "pt-BR")
          : String(bv).localeCompare(String(av), "pt-BR");
      });
  }, [
    products,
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

  const openModal = (prod: Product | null) => {
    setEditing(prod);
    setSku(prod?.sku || "");
    setCost(prod ? String(prod.custo_unitario) : "");
    setDesc(prod?.descricao || "");
    setCategory(prod?.categoria || "Automação");
    setSupplierId(prod?.fornecedor_id || activeSuppliers[0]?.id || "");
    setErrors({});
    setMenuProduct(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: { sku?: string; cost?: string; desc?: string } = {};
    if (!sku.trim()) next.sku = "Informe um SKU único válido.";
    const costNum = Number(cost);
    if (!cost || Number.isNaN(costNum) || costNum <= 0) {
      next.cost = "Informe um custo maior que zero.";
    }
    if (!desc.trim()) next.desc = "A descrição é obrigatória.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const res = await saveProduct({
        id: editing?.id,
        sku,
        descricao: desc,
        categoria: category,
        custo_unitario: costNum,
        fornecedor_id: supplierId,
      });
      if (!res.ok) {
        setErrors({ sku: res.error });
        showToast(res.error || "Erro ao salvar mercadoria.", "error");
        return;
      }
      showToast(
        editing
          ? `Mercadoria ${sku.toUpperCase()} atualizada.`
          : `Mercadoria ${sku.toUpperCase()} cadastrada com sucesso.`,
        "success"
      );
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (prod: Product) => {
    setMenuProduct(null);
    const res = await toggleProductStatus(prod.id);
    if (res.ok) {
      showToast(
        prod.status === "Ativo"
          ? `Mercadoria ${prod.sku} desativada.`
          : `Mercadoria ${prod.sku} reativada.`,
        prod.status === "Ativo" ? "warning" : "success"
      );
    }
  };

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-background">
            Mercadorias
          </h1>
          <p className="font-body text-body-md text-muted">
            Cadastro base e gestão do catálogo de produtos. Apenas mercadorias
            ativas ficam disponíveis para movimentação.
          </p>
        </div>

        <Button
          variant="primary"
          icon="add"
          onClick={() => openModal(null)}
        >
          Nova mercadoria
        </Button>
      </header>

      <section
        aria-label="Resumo do catálogo"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-sm items-stretch"
      >
        <KpiCard
          title="Total no catálogo"
          value={kpis.total}
          icon="category"
          footer={
            <span className="font-body text-body-sm text-muted">
              SKUs cadastrados
            </span>
          }
        />
        <KpiCard
          title="Mercadorias ativas"
          value={kpis.active}
          icon="check_circle"
          iconColorClass="text-success"
          valueColorClass="text-success"
          footer={
            <span className="font-body text-body-sm text-muted">
              Liberadas para movimentação
            </span>
          }
        />
        <KpiCard
          title="Desativadas"
          value={kpis.inactive}
          icon="block"
          iconColorClass="text-muted"
          valueColorClass="text-muted"
          footer={
            <span className="font-body text-body-sm text-muted">
              Bloqueadas em novos lançamentos
            </span>
          }
        />
        <KpiCard
          title="Categorias"
          value={kpis.categories}
          icon="sell"
          footer={
            <span className="font-body text-body-sm text-muted">
              Automação, Elétrica, Hidráulica, Pneumática
            </span>
          }
        />
      </section>

      {selectedSupplierBanner && (
        <div className="bg-surface border border-primary/40 rounded-lg px-sm py-xs flex items-center justify-between gap-sm">
          <div className="flex items-center gap-xs">
            <span
              className="material-symbols-outlined text-[20px] text-primary"
              aria-hidden="true"
            >
              local_shipping
            </span>
            <span className="font-body text-body-sm text-on-surface">
              Filtrado pelo fornecedor: <strong>{selectedSupplierBanner}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSupplierFilter("all")}
            className="font-label text-label-sm text-primary hover:underline cursor-pointer"
          >
            Remover filtro
          </button>
        </div>
      )}

      <section
        aria-label="Catálogo de mercadorias"
        className="flex flex-col gap-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por SKU, Descrição ou Fornecedor..."
            ariaLabel="Buscar por SKU, Descrição ou Fornecedor"
            className="w-full sm:w-96"
          />

          <FilterPopover
            title="Filtros de mercadorias"
            onReset={() => {
              setSearch("");
              setStatusFilter("all");
              setCategoryFilter("all");
              setSupplierFilter("all");
            }}
          >
            <Select
              id="prod-filter-status"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos os status</option>
              <option value="Ativo">Ativo</option>
              <option value="Desativado">Desativado</option>
            </Select>
            <Select
              id="prod-filter-cat"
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
              id="prod-filter-sup"
              label="Fornecedor vinculado"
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
                  onClick={() => handleSort("custo_unitario")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Custo unitário
                </th>
                <th
                  onClick={() => handleSort("fornecedor_nome")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Fornecedor vinculado
                </th>
                <th
                  onClick={() => handleSort("status")}
                  className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap cursor-pointer hover:text-primary"
                >
                  Status
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {loading ? (
                <TableLoadingRows colSpan={7} />
              ) : visible.length === 0 ? (
                <TableEmptyRow colSpan={7} />
              ) : (
                visible.map((p) => (
                  <tr
                    key={p.id}
                    className="transition-colors duration-state-change ease-state-change hover:bg-surface-header/60"
                  >
                    <td className="px-sm py-sm font-mono text-mono-md text-on-surface tabular-nums whitespace-nowrap">
                      {p.sku}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-on-surface max-w-xs">
                      <span className="line-clamp-2" title={p.descricao}>
                        {p.descricao}
                      </span>
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-muted whitespace-nowrap">
                      {p.categoria}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                      {formatBRL(p.custo_unitario)}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-muted whitespace-nowrap">
                      {p.fornecedor_nome || "—"}
                    </td>
                    <td className="px-sm py-sm whitespace-nowrap">
                      <Badge
                        variant={p.status === "Ativo" ? "success" : "muted"}
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-sm py-sm text-right whitespace-nowrap relative">
                      <Button
                        variant="icon"
                        icon="more_vert"
                        aria-label={`Ações para ${p.sku}`}
                        onClick={() =>
                          setMenuProduct((cur) =>
                            cur?.id === p.id ? null : p
                          )
                        }
                      />
                      {menuProduct?.id === p.id && (
                        <div className="absolute right-sm top-12 z-30 w-52 bg-surface border border-border rounded-lg py-xs shadow-xl flex flex-col text-left">
                          <button
                            type="button"
                            onClick={() => openModal(p)}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-on-surface hover:bg-surface-header flex items-center gap-xs cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px] text-primary"
                              aria-hidden="true"
                            >
                              edit
                            </span>
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(p)}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-warning hover:bg-surface-header flex items-center gap-xs cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px]"
                              aria-hidden="true"
                            >
                              power_settings_new
                            </span>
                            <span>
                              {p.status === "Ativo" ? "Desativar" : "Reativar"}
                            </span>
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar mercadoria" : "Nova mercadoria"}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            <Input
              id="prod-sku"
              label="SKU"
              mono
              placeholder="Ex.: NVL-0820"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              error={errors.sku}
            />
            <Input
              id="prod-cost"
              label="Custo unitário (R$)"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Ex.: 249.90"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              error={errors.cost}
              className="tabular-nums"
            />
          </div>

          <Input
            id="prod-desc"
            label="Descrição"
            placeholder="Ex.: Relé de Segurança Dual Channel 24V"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            error={errors.desc}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            <Select
              id="prod-cat"
              label="Categoria"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
            >
              <option value="Automação">Automação</option>
              <option value="Elétrica">Elétrica</option>
              <option value="Hidráulica">Hidráulica</option>
              <option value="Pneumática">Pneumática</option>
            </Select>

            <Select
              id="prod-sup"
              label="Fornecedor vinculado"
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
            >
              <option value="">Sem fornecedor</option>
              {activeSuppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome_fantasia || s.razao_social}
                </option>
              ))}
            </Select>
          </div>

          <footer className="flex items-center justify-end gap-sm pt-sm border-t border-border/40">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              Salvar
            </Button>
          </footer>
        </form>
      </Modal>
    </>
  );
}

export default function MercadoriasPage() {
  return (
    <Suspense fallback={null}>
      <MercadoriasContent />
    </Suspense>
  );
}
