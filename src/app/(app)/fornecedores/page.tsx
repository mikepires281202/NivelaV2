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
import { maskCNPJ, validateCNPJ } from "@/lib/formatters";
import { Supplier } from "@/lib/types";

export default function FornecedoresPage() {
  const router = useRouter();
  const { suppliers, loading, saveSupplier, toggleSupplierStatus } =
    useInventory();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [linksFilter, setLinksFilter] = useState("all");
  const [pageSize, setPageSize] = useState(10);

  const [menuSup, setMenuSup] = useState<Supplier | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<Supplier | null>(
    null
  );

  // Form fields
  const [razao, setRazao] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [fantasia, setFantasia] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    razao?: string;
    cnpj?: string;
    email?: string;
  }>({});

  const kpis = useMemo(() => {
    const active = suppliers.filter((s) => s.status === "Ativo").length;
    const linked = suppliers.filter((s) => (s.linked_active ?? 0) > 0).length;
    const inactive = suppliers.filter((s) => s.status === "Desativado").length;
    return { total: suppliers.length, active, linked, inactive };
  }, [suppliers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...suppliers]
      .filter((s) => {
        if (statusFilter !== "all" && s.status !== statusFilter) return false;
        if (linksFilter === "linked" && (s.linked_total ?? 0) === 0)
          return false;
        if (linksFilter === "unlinked" && (s.linked_total ?? 0) > 0)
          return false;
        if (
          q &&
          !s.razao_social.toLowerCase().includes(q) &&
          !(s.nome_fantasia || "").toLowerCase().includes(q) &&
          !s.cnpj.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.razao_social.localeCompare(b.razao_social, "pt-BR"));
  }, [suppliers, search, statusFilter, linksFilter]);

  const visible = filtered.slice(0, pageSize);

  const openModal = (sup: Supplier | null) => {
    setEditing(sup);
    setRazao(sup?.razao_social || "");
    setCnpj(sup?.cnpj || "");
    setFantasia(sup?.nome_fantasia || "");
    setPhone(sup?.telefone || "");
    setEmail(sup?.email || "");
    setNotes(sup?.observacoes || "");
    setErrors({});
    setMenuSup(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: { razao?: string; cnpj?: string; email?: string } = {};
    if (!razao.trim()) next.razao = "A razão social é obrigatória.";
    if (!validateCNPJ(cnpj)) next.cnpj = "CNPJ inválido.";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Informe um e-mail válido.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const res = await saveSupplier({
        id: editing?.id,
        razao_social: razao,
        nome_fantasia: fantasia,
        cnpj,
        telefone: phone,
        email,
        observacoes: notes,
      });
      if (!res.ok) {
        setErrors({ cnpj: res.error });
        showToast(res.error || "Erro ao salvar fornecedor.", "error");
        return;
      }
      showToast(
        editing
          ? "Fornecedor atualizado com sucesso."
          : "Fornecedor cadastrado com sucesso.",
        "success"
      );
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmToggle = async () => {
    if (!deactivateTarget) return;
    const res = await toggleSupplierStatus(deactivateTarget.id);
    if (!res.ok) {
      showToast(res.error || "Ação bloqueada.", "error");
      return;
    }
    showToast(
      deactivateTarget.status === "Ativo"
        ? `Fornecedor ${deactivateTarget.razao_social} desativado.`
        : `Fornecedor ${deactivateTarget.razao_social} reativado.`,
      deactivateTarget.status === "Ativo" ? "warning" : "success"
    );
    setDeactivateTarget(null);
  };

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-background">
            Fornecedores
          </h1>
          <p className="font-body text-body-md text-muted">
            Gestão cadastral com validação matemática de CNPJ e proteção de
            integridade referencial.
          </p>
        </div>

        <Button
          variant="primary"
          icon="add"
          onClick={() => openModal(null)}
        >
          Novo fornecedor
        </Button>
      </header>

      <section
        aria-label="Resumo de fornecedores"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-sm items-stretch"
      >
        <KpiCard
          title="Total cadastrados"
          value={kpis.total}
          icon="local_shipping"
          footer={
            <span className="font-body text-body-sm text-muted">
              Ordenação padrão A → Z
            </span>
          }
        />
        <KpiCard
          title="Fornecedores ativos"
          value={kpis.active}
          icon="check_circle"
          iconColorClass="text-success"
          valueColorClass="text-success"
          footer={
            <span className="font-body text-body-sm text-muted">
              Disponíveis em novos cadastros
            </span>
          }
        />
        <KpiCard
          title="Com vínculos ativos"
          value={kpis.linked}
          icon="link"
          iconColorClass="text-warning"
          valueColorClass="text-warning"
          footer={
            <span className="font-body text-body-sm text-muted">
              Protegidos contra desativação
            </span>
          }
        />
        <KpiCard
          title="Desativados"
          value={kpis.inactive}
          icon="block"
          iconColorClass="text-muted"
          valueColorClass="text-muted"
          footer={
            <span className="font-body text-body-sm text-muted">
              Ocultos em novas mercadorias
            </span>
          }
        />
      </section>

      <section
        aria-label="Listagem de fornecedores"
        className="flex flex-col gap-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por Razão social, Fantasia ou CNPJ..."
            ariaLabel="Buscar por Razão social, Nome fantasia ou CNPJ"
            className="w-full sm:w-96"
          />

          <FilterPopover
            title="Filtros de fornecedores"
            onReset={() => {
              setSearch("");
              setStatusFilter("all");
              setLinksFilter("all");
            }}
          >
            <Select
              id="sup-filter-status"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos os status</option>
              <option value="Ativo">Ativo</option>
              <option value="Desativado">Desativado</option>
            </Select>
            <Select
              id="sup-filter-links"
              label="Vínculo com mercadorias"
              value={linksFilter}
              onChange={(e) => setLinksFilter(e.target.value)}
            >
              <option value="all">Todos</option>
              <option value="linked">Com mercadorias vinculadas</option>
              <option value="unlinked">Sem mercadorias vinculadas</option>
            </Select>
          </FilterPopover>
        </div>

        <TableShell
          countText={`Mostrando ${visible.length} de ${filtered.length} fornecedores`}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
        >
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-header border-b border-border">
              <tr>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Razão social / Nome fantasia
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  CNPJ
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Contato
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Mercadorias vinculadas
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header whitespace-nowrap">
                  Status
                </th>
                <th className="px-sm py-sm font-label text-label-lg text-on-surface-header text-right whitespace-nowrap">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {loading ? (
                <TableLoadingRows colSpan={6} />
              ) : visible.length === 0 ? (
                <TableEmptyRow colSpan={6} icon="local_shipping" />
              ) : (
                visible.map((s) => (
                  <tr
                    key={s.id}
                    className="transition-colors duration-state-change ease-state-change hover:bg-surface-header/60"
                  >
                    <td className="px-sm py-sm">
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-on-surface">
                          {s.razao_social}
                        </span>
                        {s.nome_fantasia && (
                          <span className="font-body text-body-sm text-muted">
                            {s.nome_fantasia}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-sm py-sm font-mono text-mono-md text-on-surface tabular-nums whitespace-nowrap">
                      {s.cnpj}
                    </td>
                    <td className="px-sm py-sm font-body text-body-sm text-muted">
                      {[s.telefone, s.email].filter(Boolean).join(" · ") || "—"}
                    </td>
                    <td className="px-sm py-sm font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                      {s.linked_total ?? 0}
                    </td>
                    <td className="px-sm py-sm whitespace-nowrap">
                      <Badge
                        variant={s.status === "Ativo" ? "success" : "muted"}
                      >
                        {s.status}
                      </Badge>
                    </td>
                    <td className="px-sm py-sm text-right whitespace-nowrap relative">
                      <Button
                        variant="icon"
                        icon="more_vert"
                        aria-label={`Ações para ${s.razao_social}`}
                        onClick={() =>
                          setMenuSup((cur) => (cur?.id === s.id ? null : s))
                        }
                      />
                      {menuSup?.id === s.id && (
                        <div className="absolute right-sm top-12 z-30 w-60 bg-surface border border-border rounded-lg py-xs shadow-xl flex flex-col text-left">
                          <button
                            type="button"
                            onClick={() => openModal(s)}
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
                            onClick={() => {
                              setMenuSup(null);
                              router.push(`/mercadorias?fornecedor=${s.id}`);
                            }}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-on-surface hover:bg-surface-header flex items-center gap-xs cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px] text-muted"
                              aria-hidden="true"
                            >
                              category
                            </span>
                            <span>Ver mercadorias vinculadas</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeactivateTarget(s);
                              setMenuSup(null);
                            }}
                            className="w-full text-left px-sm py-xs font-body text-body-sm text-warning hover:bg-surface-header flex items-center gap-xs cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[18px]"
                              aria-hidden="true"
                            >
                              power_settings_new
                            </span>
                            <span>
                              {s.status === "Ativo" ? "Desativar" : "Reativar"}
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

      {/* Modal: Novo / Editar Fornecedor */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar fornecedor" : "Novo fornecedor"}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-sm">
          <Input
            id="sup-razao"
            label="Razão social *"
            placeholder="Ex.: Indústria Automação Paulista Ltda"
            value={razao}
            onChange={(e) => setRazao(e.target.value)}
            error={errors.razao}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            <Input
              id="sup-cnpj"
              label="CNPJ *"
              mono
              maxLength={18}
              placeholder="00.000.000/0000-00"
              value={cnpj}
              onChange={(e) => setCnpj(maskCNPJ(e.target.value))}
              error={errors.cnpj}
            />
            <Input
              id="sup-fantasia"
              label="Nome fantasia"
              placeholder="Opcional"
              value={fantasia}
              onChange={(e) => setFantasia(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            <Input
              id="sup-phone"
              label="Telefone"
              placeholder="(11) 3000-0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="tabular-nums"
            />
            <Input
              id="sup-email"
              label="E-mail"
              type="email"
              placeholder="compras@fornecedor.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
          </div>

          <div className="flex flex-col gap-xs">
            <label
              htmlFor="sup-notes"
              className="font-label text-label-lg text-on-surface"
            >
              Observações
            </label>
            <textarea
              id="sup-notes"
              rows={2}
              placeholder="Prazo médio de entrega, condições comerciais..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-background text-on-background placeholder:text-muted border border-border rounded px-sm py-xs font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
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

      {/* Modal: Bloqueio / Confirmação de Desativação */}
      <Modal
        open={!!deactivateTarget}
        onClose={() => setDeactivateTarget(null)}
        title={
          deactivateTarget?.status === "Ativo"
            ? "Desativar fornecedor"
            : "Reativar fornecedor"
        }
        maxWidthClass="max-w-md"
      >
        {deactivateTarget && (
          <div className="flex flex-col gap-md">
            {deactivateTarget.status === "Ativo" &&
            (deactivateTarget.linked_active ?? 0) > 0 ? (
              <>
                <p className="font-body text-body-md text-error">
                  Operação bloqueada: o fornecedor{" "}
                  <strong>{deactivateTarget.razao_social}</strong> possui{" "}
                  <strong>{deactivateTarget.linked_active}</strong> mercadoria(s)
                  ativa(s) vinculada(s).
                </p>
                <p className="font-body text-body-sm text-muted">
                  Desative ou desvincule essas mercadorias antes de desativar o
                  fornecedor.
                </p>
                <footer className="flex justify-end gap-sm pt-sm border-t border-border/40">
                  <Button
                    variant="secondary"
                    onClick={() => setDeactivateTarget(null)}
                  >
                    Entendi
                  </Button>
                  <Button
                    onClick={() => {
                      const id = deactivateTarget.id;
                      setDeactivateTarget(null);
                      router.push(`/mercadorias?fornecedor=${id}`);
                    }}
                  >
                    Ver mercadorias
                  </Button>
                </footer>
              </>
            ) : (
              <>
                <p className="font-body text-body-md text-muted">
                  Confirma {deactivateTarget.status === "Ativo" ? "desativar" : "reativar"}{" "}
                  o fornecedor{" "}
                  <strong className="text-on-surface">
                    {deactivateTarget.razao_social}
                  </strong>
                  ?
                </p>
                <footer className="flex justify-end gap-sm pt-sm border-t border-border/40">
                  <Button
                    variant="secondary"
                    onClick={() => setDeactivateTarget(null)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant={
                      deactivateTarget.status === "Ativo" ? "danger" : "primary"
                    }
                    onClick={handleConfirmToggle}
                  >
                    Confirmar
                  </Button>
                </footer>
              </>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
