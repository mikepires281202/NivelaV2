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
import { MovementModal } from "@/components/modals/MovementModal";
import { useInventory } from "@/components/providers/InventoryProvider";
import { formatDateTimeBR } from "@/lib/formatters";
import { Movement } from "@/lib/types";

function MovimentacoesContent() {
  const searchParams = useSearchParams();
  const initialSku = searchParams.get("sku") || "";

  const { movements, loading, reverseMovement } = useInventory();
  const { showToast } = useToast();

  const [search, setSearch] = useState(initialSku);
  const [typeFilter, setTypeFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [pageSize, setPageSize] = useState(10);

  const [newModalOpen, setNewModalOpen] = useState(false);
  const [menuMov, setMenuMov] = useState<Movement | null>(null);
  const [detailsMov, setDetailsMov] = useState<Movement | null>(null);
  const [reverseMov, setReverseMov] = useState<Movement | null>(null);

  const usersList = useMemo(
    () => Array.from(new Set(movements.map((m) => m.usuario_nome))),
    [movements]
  );

  const kpis = useMemo(() => {
    const inQty = movements
      .filter((m) => m.tipo === "Entrada")
      .reduce((acc, m) => acc + m.quantidade, 0);
    const outQty = movements
      .filter((m) => m.tipo === "Saída")
      .reduce((acc, m) => acc + m.quantidade, 0);
    const adjCount = movements.filter((m) => m.tipo === "Ajuste").length;
    return {
      total: movements.length,
      inQty,
      outQty,
      adjCount,
    };
  }, [movements]);

  const setPeriodPreset = (preset: "today" | "7d" | "30d") => {
    const now = new Date();
    const end = now.toISOString().slice(0, 10);
    const startDate = new Date(now);
    if (preset === "7d") startDate.setDate(now.getDate() - 7);
    if (preset === "30d") startDate.setDate(now.getDate() - 30);
    setDateStart(startDate.toISOString().slice(0, 10));
    setDateEnd(end);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...movements]
      .filter((m) => {
        if (typeFilter !== "all" && m.tipo !== typeFilter) return false;
        if (userFilter !== "all" && m.usuario_nome !== userFilter) return false;
        const day = m.created_at.slice(0, 10);
        if (dateStart && day < dateStart) return false;
        if (dateEnd && day > dateEnd) return false;
        if (
          q &&
          !m.sku.toLowerCase().includes(q) &&
          !m.descricao.toLowerCase().includes(q) &&
          !m.motivo.toLowerCase().includes(q) &&
          !m.codigo.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [movements, search, typeFilter, userFilter, dateStart, dateEnd]);

  const visible = filtered.slice(0, pageSize);

  const handleConfirmReverse = async () => {
    if (!reverseMov) return;
    const res = await reverseMovement(reverseMov.id);
    if (!res.ok) {
      showToast(res.error || "Não foi possível estornar.", "error");
      return;
    }
    showToast(
      `Estorno de ${reverseMov.codigo} registrado no histórico.`,
      "success"
    );
    setReverseMov(null);
  };

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-background">
            Movimentações
          </h1>
          <p className="font-body text-body-md text-muted">
            Histórico cronológico auditável e imutável de entradas, saídas e
            ajustes do estoque.
          </p>
        </div>

        <Button
          variant="primary"
          icon="add"
          onClick={() => setNewModalOpen(true)}
        >
          Nova movimentação
        </Button>
      </header>

      <section
        aria-label="Resumo das movimentações"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-sm items-stretch"
      >
        <KpiCard
          title="Registros auditados"
          value={kpis.total}
          icon="history"
          footer={
            <span className="font-body text-body-sm text-muted">
              Histórico imutável
            </span>
          }
        />
        <KpiCard
          title="Entradas"
          value={`+${kpis.inQty}`}
          icon="south_west"
          iconColorClass="text-success"
          valueColorClass="text-success"
          footer={
            <span className="font-body text-body-sm text-muted">
              Unidades recebidas
            </span>
          }
        />
        <KpiCard
          title="Saídas"
          value={`-${kpis.outQty}`}
          icon="north_east"
          iconColorClass="text-error"
          valueColorClass="text-error"
          footer={
            <span className="font-body text-body-sm text-muted">
              Unidades expedidas
            </span>
          }
        />
        <KpiCard
          title="Ajustes"
          value={kpis.adjCount}
          icon="tune"
          iconColorClass="text-warning"
          valueColorClass="text-warning"
          footer={
            <span className="font-body text-body-sm text-muted">
              Correções de inventário
            </span>
          }
        />
      </section>

      <section
        aria-label="Histórico de movimentações"
        className="flex flex-col gap-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por SKU, Descrição ou Motivo..."
            ariaLabel="Buscar por SKU, Descrição ou Motivo"
            className="w-full sm:w-96"
          />

          <FilterPopover
            title="Filtros de movimentação"
            onReset={() => {
              setSearch("");
              setTypeFilter("all");
              setUserFilter("all");
              setDateStart("");
              setDateEnd("");
            }}
          >
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-muted">
                Período rápido
              </span>
              <div className="grid grid-cols-3 gap-xs">
                <button
                  type="button"
                  onClick={() => setPeriodPreset("today")}
                  className="px-xs py-1 bg-background border border-border rounded text-label-sm text-on-surface hover:border-primary cursor-pointer"
                >
                  Hoje
                </button>
                <button
                  type="button"
                  onClick={() => setPeriodPreset("7d")}
                  className="px-xs py-1 bg-background border border-border rounded text-label-sm text-on-surface hover:border-primary cursor-pointer"
                >
                  Últimos 7d
                </button>
                <button
                  type="button"
                  onClick={() => setPeriodPreset("30d")}
                  className="px-xs py-1 bg-background border border-border rounded text-label-sm text-on-surface hover:border-primary cursor-pointer"
                >
                  Últimos 30d
                </button>
              </div>
              <div className="grid grid-cols-2 gap-xs pt-xs">
                <Input
                  type="date"
                  aria-label="Data inicial"
                  value={dateStart}
                  onChange={(e) => setDateStart(e.target.value)}
                />
                <Input
                  type="date"
                  aria-label="Data final"
                  value={dateEnd}
                  onChange={(e) => setDateEnd(e.target.value)}
                />
              </div>
            </div>

            <Select
              id="mov-filter-type"
              label="Tipo"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">Todos os tipos</option>
              <option value="Entrada">Entrada</option>
              <option value="Saída">Saída</option>
              <option value="Ajuste">Ajuste</option>
            </Select>

            <Select
              id="mov-filter-user"
              label="Usuário"
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
            >
              <option value="all">Todos os usuários</option>
              {usersList.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </Select>
          </FilterPopover>
        </div>

        <TableShell
          countText={`Mostrando ${visible.length} de ${filtered.length} movimentações`}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
        >
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-header border-b border-border">
              <tr>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Data/Hora
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Tipo
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  SKU
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Descrição
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Quantidade
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Motivo
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Usuário
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {loading ? (
                <TableLoadingRows colSpan={8} />
              ) : visible.length === 0 ? (
                <TableEmptyRow colSpan={8} icon="history" />
              ) : (
                visible.map((m) => (
                  <tr
                    key={m.id}
                    className={`transition-colors duration-state-change ease-state-change hover:bg-surface-header/60 ${
                      m.estornado ? "opacity-60" : ""
                    }`}
                  >
                    <td className="px-sm py-sm font-mono text-mono-md text-muted tabular-nums whitespace-nowrap">
                      {formatDateTimeBR(m.created_at)}
                    </td>
                    <td className="px-sm py-sm whitespace-nowrap">
                      <Badge
                        variant={
                          m.tipo === "Entrada"
                            ? "success"
                            : m.tipo === "Saída"
                              ? "error"
                              : "warning"
                        }
                      >
                        {m.tipo}
                      </Badge>
                    </td>
                    <td className="px-sm py-sm font-mono text-mono-md text-on-surface tabular-nums whitespace-nowrap">
                      {m.sku}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-on-surface max-w-xs">
                      <span className="line-clamp-1" title={m.descricao}>
                        {m.descricao}
                      </span>
                    </td>
                    <td
                      className={`px-sm py-sm font-mono text-mono-md text-right tabular-nums whitespace-nowrap ${
                        m.sinal === "+" ? "text-success" : "text-error"
                      }`}
                    >
                      {m.sinal}
                      {m.quantidade}
                    </td>
                    <td className="px-sm py-sm font-body text-body-sm text-muted max-w-xs">
                      <span className="line-clamp-1" title={m.motivo}>
                        {m.motivo}
                        {m.estornado ? " (Estornada)" : ""}
                      </span>
                    </td>
                    <td className="px-sm py-sm font-body text-body-sm text-on-surface whitespace-nowrap">
                      {m.usuario_nome}
                    </td>
                    <td className="px-sm py-sm text-right whitespace-nowrap relative">
                      <Button
                        variant="icon"
                        icon="more_vert"
                        aria-label={`Ações para ${m.codigo}`}
                        onClick={() =>
                          setMenuMov((cur) => (cur?.id === m.id ? null : m))
                        }
                      />
                      {menuMov?.id === m.id && (
                        <div className="absolute right-sm top-12 z-30 w-56 bg-surface border border-border rounded-lg py-xs shadow-xl flex flex-col text-left">
                          <button
                            type="button"
                            onClick={() => {
                              setDetailsMov(m);
                              setMenuMov(null);
                            }}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-on-surface hover:bg-surface-header flex items-center gap-xs cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px] text-primary"
                              aria-hidden="true"
                            >
                              visibility
                            </span>
                            <span>Visualizar detalhes</span>
                          </button>
                          <button
                            type="button"
                            disabled={m.estornado || m.is_estorno}
                            onClick={() => {
                              setReverseMov(m);
                              setMenuMov(null);
                            }}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-error hover:bg-surface-header flex items-center gap-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px]"
                              aria-hidden="true"
                            >
                              undo
                            </span>
                            <span>Estornar movimentação</span>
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

      <MovementModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
      />

      <Modal
        open={!!detailsMov}
        onClose={() => setDetailsMov(null)}
        title="Detalhes da movimentação"
        maxWidthClass="max-w-md"
      >
        {detailsMov && (
          <div className="flex flex-col gap-xs font-body text-body-sm text-on-surface">
            <div className="flex justify-between py-1 border-b border-border/30">
              <span className="text-muted">Código:</span>
              <span className="font-mono">{detailsMov.codigo}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-border/30">
              <span className="text-muted">Data/Hora:</span>
              <span>{formatDateTimeBR(detailsMov.created_at)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-border/30">
              <span className="text-muted">Tipo:</span>
              <span>{detailsMov.tipo}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-border/30">
              <span className="text-muted">SKU:</span>
              <span className="font-mono">{detailsMov.sku}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-border/30">
              <span className="text-muted">Quantidade:</span>
              <span className="font-mono">
                {detailsMov.sinal}
                {detailsMov.quantidade}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-border/30">
              <span className="text-muted">Usuário:</span>
              <span>{detailsMov.usuario_nome}</span>
            </div>
            <div className="flex flex-col gap-1 pt-1">
              <span className="text-muted">Motivo:</span>
              <p className="bg-background border border-border rounded p-xs text-on-surface">
                {detailsMov.motivo}
              </p>
            </div>
            <footer className="flex justify-end pt-sm border-t border-border/40 mt-xs">
              <Button variant="secondary" onClick={() => setDetailsMov(null)}>
                Fechar
              </Button>
            </footer>
          </div>
        )}
      </Modal>

      <Modal
        open={!!reverseMov}
        onClose={() => setReverseMov(null)}
        title="Estornar movimentação"
        maxWidthClass="max-w-md"
      >
        {reverseMov && (
          <div className="flex flex-col gap-md">
            <p className="font-body text-body-md text-muted">
              Deseja estornar a movimentação{" "}
              <strong className="text-on-surface">{reverseMov.codigo}</strong> (
              {reverseMov.sinal}
              {reverseMov.quantidade} un. de {reverseMov.sku})? Será criado um
              novo lançamento de ajuste inverso para manter o histórico
              imutável.
            </p>
            <footer className="flex items-center justify-end gap-sm pt-sm border-t border-border/40">
              <Button variant="secondary" onClick={() => setReverseMov(null)}>
                Cancelar
              </Button>
              <Button variant="danger" onClick={handleConfirmReverse}>
                Confirmar estorno
              </Button>
            </footer>
          </div>
        )}
      </Modal>
    </>
  );
}

export default function MovimentacoesPage() {
  return (
    <Suspense fallback={null}>
      <MovimentacoesContent />
    </Suspense>
  );
}
