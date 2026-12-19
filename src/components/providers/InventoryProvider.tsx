"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { getStockStatus } from "@/lib/formatters";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  ActiveStatus,
  Category,
  Movement,
  MovementSign,
  MovementType,
  Product,
  Supplier,
} from "@/lib/types";

interface InventoryContextValue {
  suppliers: Supplier[];
  products: Product[];
  movements: Movement[];
  loading: boolean;
  configured: boolean;
  criticalCount: number;
  userName: string;
  userRole: string;
  signOut: () => Promise<void>;
  refreshAll: () => Promise<void>;
  createMovement: (input: {
    tipo: MovementType;
    sinal: MovementSign;
    mercadoria_id: string;
    quantidade: number;
    motivo: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  reverseMovement: (
    movementId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  updateMinStock: (
    productId: string,
    minQty: number
  ) => Promise<{ ok: boolean; error?: string }>;
  saveProduct: (input: {
    id?: string;
    sku: string;
    descricao: string;
    categoria: Category;
    custo_unitario: number;
    fornecedor_id: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  toggleProductStatus: (
    productId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  saveSupplier: (input: {
    id?: string;
    razao_social: string;
    nome_fantasia: string;
    cnpj: string;
    telefone: string;
    email: string;
    observacoes: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  toggleSupplierStatus: (
    supplierId: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Usuário NIVELA");
  const [userRole, setUserRole] = useState("Operações");

  const refreshAll = useCallback(async () => {
    if (!configured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const metaName =
          (user.user_metadata?.full_name as string | undefined) ||
          user.email?.split("@")[0] ||
          "Usuário NIVELA";
        setUserName(metaName);
        setUserRole(user.email || "Operações");
      }

      const [supRes, prodRes, movRes] = await Promise.all([
        supabase
          .from("fornecedores")
          .select("*")
          .order("razao_social", { ascending: true }),
        supabase
          .from("mercadorias")
          .select("*, fornecedores(razao_social, nome_fantasia)")
          .order("sku", { ascending: true }),
        supabase
          .from("movimentacoes")
          .select("*, mercadorias(sku, descricao, categoria)")
          .order("created_at", { ascending: false }),
      ]);

      if (supRes.data) {
        setSuppliers(supRes.data as Supplier[]);
      }

      if (prodRes.data) {
        const mappedProducts: Product[] = prodRes.data.map((row) => {
          const sup = row.fornecedores as
            | { razao_social?: string; nome_fantasia?: string }
            | null
            | undefined;
          return {
            id: row.id,
            sku: row.sku,
            descricao: row.descricao,
            categoria: row.categoria as Category,
            custo_unitario: Number(row.custo_unitario),
            fornecedor_id: row.fornecedor_id,
            fornecedor_nome:
              sup?.nome_fantasia || sup?.razao_social || undefined,
            status: row.status as ActiveStatus,
            saldo_atual: row.saldo_atual,
            estoque_minimo: row.estoque_minimo,
            created_at: row.created_at,
          };
        });
        setProducts(mappedProducts);
      }

      if (movRes.data) {
        const mappedMovements: Movement[] = movRes.data.map((row) => {
          const prod = row.mercadorias as
            | { sku?: string; descricao?: string; categoria?: Category }
            | null
            | undefined;
          return {
            id: row.id,
            codigo: row.codigo,
            tipo: row.tipo as MovementType,
            sinal: row.sinal as MovementSign,
            quantidade: row.quantidade,
            motivo: row.motivo,
            mercadoria_id: row.mercadoria_id,
            sku: prod?.sku || "—",
            descricao: prod?.descricao || "—",
            categoria: (prod?.categoria as Category) || "Automação",
            usuario_nome: row.usuario_nome,
            estornado: row.estornado,
            is_estorno: row.is_estorno,
            movimentacao_origem_id: row.movimentacao_origem_id,
            created_at: row.created_at,
          };
        });
        setMovements(mappedMovements);
      }
    } finally {
      setLoading(false);
    }
  }, [configured]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const signOut = useCallback(async () => {
    if (configured) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }, [configured, router]);

  const criticalCount = useMemo(() => {
    return products.filter(
      (p) =>
        p.status === "Ativo" &&
        getStockStatus(p.saldo_atual, p.estoque_minimo) !== "Normal"
    ).length;
  }, [products]);

  const suppliersWithCounts = useMemo(() => {
    return suppliers.map((s) => {
      const linked = products.filter((p) => p.fornecedor_id === s.id);
      return {
        ...s,
        linked_total: linked.length,
        linked_active: linked.filter((p) => p.status === "Ativo").length,
      };
    });
  }, [suppliers, products]);

  const createMovement = useCallback(
    async (input: {
      tipo: MovementType;
      sinal: MovementSign;
      mercadoria_id: string;
      quantidade: number;
      motivo: string;
    }) => {
      if (!configured) {
        return { ok: false, error: "Supabase não configurado em .env.local." };
      }
      const prod = products.find((p) => p.id === input.mercadoria_id);
      if (!prod) return { ok: false, error: "Mercadoria não encontrada." };
      if (prod.status !== "Ativo") {
        return {
          ok: false,
          error: "Apenas mercadorias ativas podem ser movimentadas.",
        };
      }
      if (input.sinal === "-" && prod.saldo_atual < input.quantidade) {
        return {
          ok: false,
          error: `Saldo insuficiente. Disponível: ${prod.saldo_atual}.`,
        };
      }

      const supabase = createClient();
      const nextSaldo =
        input.sinal === "+"
          ? prod.saldo_atual + input.quantidade
          : prod.saldo_atual - input.quantidade;
      const codigo = `MOV-${Math.floor(1000 + Math.random() * 9000)}`;

      const { error: movErr } = await supabase.from("movimentacoes").insert({
        codigo,
        mercadoria_id: prod.id,
        tipo: input.tipo,
        sinal: input.sinal,
        quantidade: input.quantidade,
        motivo: input.motivo,
        usuario_nome: userName,
      });

      if (movErr) return { ok: false, error: movErr.message };

      const { error: prodErr } = await supabase
        .from("mercadorias")
        .update({ saldo_atual: nextSaldo })
        .eq("id", prod.id);

      if (prodErr) return { ok: false, error: prodErr.message };

      await refreshAll();
      return { ok: true };
    },
    [configured, products, userName, refreshAll]
  );

  const reverseMovement = useCallback(
    async (movementId: string) => {
      if (!configured) {
        return { ok: false, error: "Supabase não configurado em .env.local." };
      }
      const target = movements.find((m) => m.id === movementId);
      if (!target) return { ok: false, error: "Movimentação não encontrada." };
      if (target.estornado || target.is_estorno) {
        return {
          ok: false,
          error: "Esta movimentação não pode ser estornada.",
        };
      }

      const prod = products.find((p) => p.id === target.mercadoria_id);
      if (!prod) return { ok: false, error: "Mercadoria não encontrada." };

      const reverseSign: MovementSign = target.sinal === "+" ? "-" : "+";
      if (reverseSign === "-" && prod.saldo_atual < target.quantidade) {
        return {
          ok: false,
          error: `Estorno bloqueado: saldo atual (${prod.saldo_atual}) ficaria negativo.`,
        };
      }

      const nextSaldo =
        reverseSign === "+"
          ? prod.saldo_atual + target.quantidade
          : prod.saldo_atual - target.quantidade;

      const supabase = createClient();
      const codigo = `MOV-${Math.floor(1000 + Math.random() * 9000)}`;

      const { error: revErr } = await supabase.from("movimentacoes").insert({
        codigo,
        mercadoria_id: prod.id,
        tipo: "Ajuste",
        sinal: reverseSign,
        quantidade: target.quantidade,
        motivo: `Estorno automático de ${target.codigo}`,
        usuario_nome: userName,
        is_estorno: true,
        movimentacao_origem_id: target.id,
      });
      if (revErr) return { ok: false, error: revErr.message };

      await supabase
        .from("movimentacoes")
        .update({ estornado: true })
        .eq("id", target.id);

      await supabase
        .from("mercadorias")
        .update({ saldo_atual: nextSaldo })
        .eq("id", prod.id);

      await refreshAll();
      return { ok: true };
    },
    [configured, movements, products, userName, refreshAll]
  );

  const updateMinStock = useCallback(
    async (productId: string, minQty: number) => {
      if (!configured) {
        return { ok: false, error: "Supabase não configurado em .env.local." };
      }
      const supabase = createClient();
      const { error } = await supabase
        .from("mercadorias")
        .update({ estoque_minimo: minQty })
        .eq("id", productId);

      if (error) return { ok: false, error: error.message };
      await refreshAll();
      return { ok: true };
    },
    [configured, refreshAll]
  );

  const saveProduct = useCallback(
    async (input: {
      id?: string;
      sku: string;
      descricao: string;
      categoria: Category;
      custo_unitario: number;
      fornecedor_id: string;
    }) => {
      if (!configured) {
        return { ok: false, error: "Supabase não configurado em .env.local." };
      }
      const supabase = createClient();
      const payload = {
        sku: input.sku.trim().toUpperCase(),
        descricao: input.descricao.trim(),
        categoria: input.categoria,
        custo_unitario: input.custo_unitario,
        fornecedor_id: input.fornecedor_id || null,
      };

      const { error } = input.id
        ? await supabase
            .from("mercadorias")
            .update(payload)
            .eq("id", input.id)
        : await supabase.from("mercadorias").insert(payload);

      if (error) {
        if (error.code === "23505") {
          return {
            ok: false,
            error: "Já existe uma mercadoria com este SKU.",
          };
        }
        return { ok: false, error: error.message };
      }
      await refreshAll();
      return { ok: true };
    },
    [configured, refreshAll]
  );

  const toggleProductStatus = useCallback(
    async (productId: string) => {
      if (!configured) {
        return { ok: false, error: "Supabase não configurado em .env.local." };
      }
      const prod = products.find((p) => p.id === productId);
      if (!prod) return { ok: false, error: "Mercadoria não encontrada." };

      const supabase = createClient();
      const nextStatus: ActiveStatus =
        prod.status === "Ativo" ? "Desativado" : "Ativo";
      const { error } = await supabase
        .from("mercadorias")
        .update({ status: nextStatus })
        .eq("id", productId);

      if (error) return { ok: false, error: error.message };
      await refreshAll();
      return { ok: true };
    },
    [configured, products, refreshAll]
  );

  const saveSupplier = useCallback(
    async (input: {
      id?: string;
      razao_social: string;
      nome_fantasia: string;
      cnpj: string;
      telefone: string;
      email: string;
      observacoes: string;
    }) => {
      if (!configured) {
        return { ok: false, error: "Supabase não configurado em .env.local." };
      }
      const supabase = createClient();
      const payload = {
        razao_social: input.razao_social.trim(),
        nome_fantasia: input.nome_fantasia.trim() || null,
        cnpj: input.cnpj,
        telefone: input.telefone.trim() || null,
        email: input.email.trim() || null,
        observacoes: input.observacoes.trim() || null,
      };

      const { error } = input.id
        ? await supabase
            .from("fornecedores")
            .update(payload)
            .eq("id", input.id)
        : await supabase.from("fornecedores").insert(payload);

      if (error) {
        if (error.code === "23505") {
          return { ok: false, error: "CNPJ já cadastrado no sistema." };
        }
        return { ok: false, error: error.message };
      }
      await refreshAll();
      return { ok: true };
    },
    [configured, refreshAll]
  );

  const toggleSupplierStatus = useCallback(
    async (supplierId: string) => {
      if (!configured) {
        return { ok: false, error: "Supabase não configurado em .env.local." };
      }
      const sup = suppliersWithCounts.find((s) => s.id === supplierId);
      if (!sup) return { ok: false, error: "Fornecedor não encontrado." };
      if (sup.status === "Ativo" && (sup.linked_active ?? 0) > 0) {
        return {
          ok: false,
          error: `Não é possível desativar: existem ${sup.linked_active} mercadorias ativas vinculadas.`,
        };
      }

      const supabase = createClient();
      const nextStatus: ActiveStatus =
        sup.status === "Ativo" ? "Desativado" : "Ativo";
      const { error } = await supabase
        .from("fornecedores")
        .update({ status: nextStatus })
        .eq("id", supplierId);

      if (error) return { ok: false, error: error.message };
      await refreshAll();
      return { ok: true };
    },
    [configured, suppliersWithCounts, refreshAll]
  );

  return (
    <InventoryContext.Provider
      value={{
        suppliers: suppliersWithCounts,
        products,
        movements,
        loading,
        configured,
        criticalCount,
        userName,
        userRole,
        signOut,
        refreshAll,
        createMovement,
        reverseMovement,
        updateMinStock,
        saveProduct,
        toggleProductStatus,
        saveSupplier,
        toggleSupplierStatus,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) {
    throw new Error("useInventory must be used within an InventoryProvider");
  }
  return ctx;
}
