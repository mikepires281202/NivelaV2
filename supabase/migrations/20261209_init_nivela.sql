-- ============================================================================
-- NIVELA SaaS — PostgreSQL Schema & Row Level Security (RLS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Tabela: fornecedores
CREATE TABLE IF NOT EXISTS public.fornecedores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  razao_social text NOT NULL,
  nome_fantasia text,
  cnpj text NOT NULL,
  telefone text,
  email text,
  observacoes text,
  status text NOT NULL DEFAULT 'Ativo' CHECK (status IN ('Ativo', 'Desativado')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_fornecedores_user_cnpj
  ON public.fornecedores (user_id, cnpj);
CREATE INDEX IF NOT EXISTS idx_fornecedores_user_id
  ON public.fornecedores (user_id);

-- 2. Tabela: mercadorias
CREATE TABLE IF NOT EXISTS public.mercadorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  sku text NOT NULL,
  descricao text NOT NULL,
  categoria text NOT NULL CHECK (categoria IN ('Automação', 'Elétrica', 'Hidráulica', 'Pneumática')),
  custo_unitario numeric(12, 2) NOT NULL CHECK (custo_unitario > 0),
  fornecedor_id uuid REFERENCES public.fornecedores(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'Ativo' CHECK (status IN ('Ativo', 'Desativado')),
  saldo_atual integer NOT NULL DEFAULT 0 CHECK (saldo_atual >= 0),
  estoque_minimo integer NOT NULL DEFAULT 0 CHECK (estoque_minimo >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_mercadorias_user_sku
  ON public.mercadorias (user_id, sku);
CREATE INDEX IF NOT EXISTS idx_mercadorias_user_id
  ON public.mercadorias (user_id);
CREATE INDEX IF NOT EXISTS idx_mercadorias_fornecedor_id
  ON public.mercadorias (fornecedor_id);

-- 3. Tabela: movimentacoes (histórico auditável)
CREATE TABLE IF NOT EXISTS public.movimentacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  codigo text NOT NULL,
  mercadoria_id uuid NOT NULL REFERENCES public.mercadorias(id) ON DELETE RESTRICT,
  tipo text NOT NULL CHECK (tipo IN ('Entrada', 'Saída', 'Ajuste')),
  sinal text NOT NULL CHECK (sinal IN ('+', '-')),
  quantidade integer NOT NULL CHECK (quantidade > 0),
  motivo text NOT NULL,
  usuario_nome text NOT NULL,
  estornado boolean NOT NULL DEFAULT false,
  is_estorno boolean NOT NULL DEFAULT false,
  movimentacao_origem_id uuid REFERENCES public.movimentacoes(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_movimentacoes_user_created
  ON public.movimentacoes (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_mercadoria_id
  ON public.movimentacoes (mercadoria_id);

-- Trigger de updated_at automático
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_fornecedores_updated_at ON public.fornecedores;
CREATE TRIGGER trg_fornecedores_updated_at
  BEFORE UPDATE ON public.fornecedores
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_mercadorias_updated_at ON public.mercadorias;
CREATE TRIGGER trg_mercadorias_updated_at
  BEFORE UPDATE ON public.mercadorias
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) OBRIGATÓRIO EM TODAS AS TABELAS
-- ============================================================================

ALTER TABLE public.fornecedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mercadorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimentacoes ENABLE ROW LEVEL SECURITY;

-- Políticas: fornecedores
DROP POLICY IF EXISTS "fornecedores_select_own" ON public.fornecedores;
CREATE POLICY "fornecedores_select_own"
  ON public.fornecedores FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "fornecedores_insert_own" ON public.fornecedores;
CREATE POLICY "fornecedores_insert_own"
  ON public.fornecedores FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "fornecedores_update_own" ON public.fornecedores;
CREATE POLICY "fornecedores_update_own"
  ON public.fornecedores FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "fornecedores_delete_own" ON public.fornecedores;
CREATE POLICY "fornecedores_delete_own"
  ON public.fornecedores FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Políticas: mercadorias
DROP POLICY IF EXISTS "mercadorias_select_own" ON public.mercadorias;
CREATE POLICY "mercadorias_select_own"
  ON public.mercadorias FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "mercadorias_insert_own" ON public.mercadorias;
CREATE POLICY "mercadorias_insert_own"
  ON public.mercadorias FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "mercadorias_update_own" ON public.mercadorias;
CREATE POLICY "mercadorias_update_own"
  ON public.mercadorias FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "mercadorias_delete_own" ON public.mercadorias;
CREATE POLICY "mercadorias_delete_own"
  ON public.mercadorias FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Políticas: movimentacoes
DROP POLICY IF EXISTS "movimentacoes_select_own" ON public.movimentacoes;
CREATE POLICY "movimentacoes_select_own"
  ON public.movimentacoes FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "movimentacoes_insert_own" ON public.movimentacoes;
CREATE POLICY "movimentacoes_insert_own"
  ON public.movimentacoes FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "movimentacoes_update_own" ON public.movimentacoes;
CREATE POLICY "movimentacoes_update_own"
  ON public.movimentacoes FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "movimentacoes_delete_own" ON public.movimentacoes;
CREATE POLICY "movimentacoes_delete_own"
  ON public.movimentacoes FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
