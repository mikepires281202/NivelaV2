"use client";

import React, { useEffect, useState } from "react";
import { Button, Input, Modal, Select, useToast } from "@/components/ui";
import { useInventory } from "@/components/providers/InventoryProvider";
import { MovementSign } from "@/lib/types";

export interface MovementModalProps {
  open: boolean;
  onClose: () => void;
  defaultProductId?: string;
}

export function MovementModal({
  open,
  onClose,
  defaultProductId = "",
}: MovementModalProps) {
  const { products, createMovement } = useInventory();
  const { showToast } = useToast();

  const activeProducts = products.filter((p) => p.status === "Ativo");

  const [tipo, setTipo] = useState<"Entrada" | "Saída">("Entrada");
  const [productId, setProductId] = useState(defaultProductId);
  const [quantidade, setQuantidade] = useState("");
  const [motivo, setMotivo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    product?: string;
    qty?: string;
    reason?: string;
  }>({});

  useEffect(() => {
    if (open) {
      setProductId(defaultProductId || "");
      setErrors({});
    }
  }, [open, defaultProductId]);

  const handleSave = async (keepOpen: boolean) => {
    const nextErrors: { product?: string; qty?: string; reason?: string } = {};
    if (!productId) nextErrors.product = "Selecione uma mercadoria ativa.";
    const qtyNum = Number(quantidade);
    if (!quantidade || !Number.isInteger(qtyNum) || qtyNum <= 0) {
      nextErrors.qty = "Informe um inteiro positivo válido.";
    }
    if (!motivo.trim()) {
      nextErrors.reason = "O motivo é obrigatório para auditoria.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const sinal: MovementSign = tipo === "Entrada" ? "+" : "-";
      const res = await createMovement({
        tipo,
        sinal,
        mercadoria_id: productId,
        quantidade: qtyNum,
        motivo: motivo.trim(),
      });
      if (!res.ok) {
        showToast(res.error || "Erro ao registrar movimentação.", "error");
        return;
      }

      showToast(
        `${tipo} de ${qtyNum} un. registrada e saldo atualizado.`,
        "success"
      );

      if (keepOpen) {
        setQuantidade("");
        setMotivo("");
        setErrors({});
      } else {
        setQuantidade("");
        setMotivo("");
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nova movimentação">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(false);
        }}
        className="flex flex-col gap-sm"
      >
        <Select
          id="mov-type"
          label="Tipo de operação"
          value={tipo}
          onChange={(e) => setTipo(e.target.value as "Entrada" | "Saída")}
        >
          <option value="Entrada">Entrada (+)</option>
          <option value="Saída">Saída (-)</option>
        </Select>

        <Select
          id="mov-sku"
          label="Mercadoria (somente Ativas)"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          error={errors.product}
        >
          <option value="">Selecione por SKU ou Descrição...</option>
          {activeProducts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.sku} — {p.descricao} (Saldo: {p.saldo_atual})
            </option>
          ))}
        </Select>

        <Input
          id="mov-qty"
          label="Quantidade"
          type="number"
          min={1}
          placeholder="Ex.: 10"
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          error={errors.qty}
          className="tabular-nums"
        />

        <Input
          id="mov-reason"
          label="Motivo"
          type="text"
          placeholder="Ex.: Nota fiscal 45812, ordem de produção OP-902..."
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          error={errors.reason}
        />

        <footer className="flex flex-wrap items-center justify-end gap-sm pt-sm border-t border-border/40">
          <Button
            type="button"
            variant="secondary"
            disabled={submitting}
            onClick={() => handleSave(true)}
          >
            Salvar e lançar outra
          </Button>
          <Button type="submit" loading={submitting}>
            Salvar
          </Button>
        </footer>
      </form>
    </Modal>
  );
}
