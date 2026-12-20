"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, useToast } from "@/components/ui";
import { formatSupabaseAuthError } from "@/lib/supabase/auth-errors";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type FeedbackState = { type: "error" | "success"; message: string } | null;

function CadastroContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const plano = searchParams.get("plano");
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formFeedback, setFormFeedback] = useState<FeedbackState>(null);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  const planLabel =
    plano === "anual"
      ? "Plano Anual • R$ 19,00/mês (R$ 228,00/ano)"
      : plano === "mensal"
        ? "Plano Mensal • R$ 29,98/mês (R$ 359,76/ano)"
        : null;

  const validate = () => {
    const next: { name?: string; email?: string; password?: string } = {};
    if (!name.trim()) {
      next.name = "Informe seu nome completo.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Informe um e-mail válido.";
    }
    if (!password || password.length < 6) {
      next.password = "A senha deve ter pelo menos 6 caracteres.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);
    if (!validate()) return;

    if (!isSupabaseConfigured()) {
      const msg =
        "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY nas variáveis de ambiente.";
      setFormFeedback({ type: "error", message: msg });
      showToast(msg, "error");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const trimmedEmail = email.trim();
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: name.trim(),
            selected_plan: plano === "anual" ? "anual" : "mensal",
          },
        },
      });

      if (error) {
        const msg = formatSupabaseAuthError(error);
        setFormFeedback({ type: "error", message: msg });
        showToast(msg, "error");
        return;
      }

      if (
        !data.session &&
        data.user?.identities &&
        data.user.identities.length === 0
      ) {
        const msg =
          "Este e-mail já está cadastrado. Acesse 'Já tenho conta' para entrar.";
        setFormFeedback({ type: "error", message: msg });
        showToast(msg, "error");
        return;
      }

      if (data.session) {
        showToast("Conta criada com sucesso! Redirecionando...", "success");
        router.push("/dashboard");
        router.refresh();
      } else {
        const msg = `Conta criada! Enviamos um link de confirmação para ${trimmedEmail}. Verifique sua caixa de entrada e spam para ativar o acesso.`;
        setFormFeedback({ type: "success", message: msg });
        showToast(msg, "success");
      }
    } catch (err) {
      const msg = formatSupabaseAuthError(err);
      setFormFeedback({ type: "error", message: msg });
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] text-[#1E212B] font-[family-name:var(--font-inter)] flex flex-col items-center justify-center p-md">
      <div className="w-full max-w-md flex flex-col gap-md">
        <section
          aria-labelledby="cadastro-heading"
          className="bg-surface border border-border rounded-lg p-lg flex flex-col gap-md text-on-surface shadow-lg"
        >
          <header className="flex flex-col gap-xs">
            <Link
              href="/"
              className="font-headline text-headline-lg text-on-surface tracking-tight hover:text-primary transition-colors w-fit"
            >
              Nivela
            </Link>
            <h1
              id="cadastro-heading"
              className="font-headline text-headline-md text-on-surface pt-xs"
            >
              Criar sua conta
            </h1>
            {planLabel && (
              <span className="inline-flex w-fit items-center rounded-full bg-[#C5A059] px-3 py-1 text-xs font-semibold text-[#1E212B] tabular-nums">
                {planLabel}
              </span>
            )}
          </header>

          {formFeedback && (
            <div
              role="alert"
              className={`rounded-md border px-sm py-xs font-body text-body-sm ${
                formFeedback.type === "error"
                  ? "border-error/40 bg-error/15 text-error"
                  : "border-success/40 bg-success/15 text-success"
              }`}
            >
              {formFeedback.message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-sm" noValidate>
            <Input
              id="cadastro-name"
              label="Nome completo"
              type="text"
              autoComplete="name"
              placeholder="Ex.: Marina Costa"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
            />

            <Input
              id="cadastro-email"
              label="E-mail"
              type="email"
              autoComplete="email"
              placeholder="nome@sualoja.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />

            <Input
              id="cadastro-password"
              label="Senha"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              rightElement={
                <button
                  type="button"
                  aria-label="Mostrar ou ocultar senha"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded text-muted hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              }
            />

            <div className="pt-xs">
              <Button type="submit" loading={loading} className="w-full">
                {loading ? "Criando conta..." : "Criar conta"}
              </Button>
            </div>
          </form>

          <footer className="pt-sm border-t border-border/40 flex items-center justify-between gap-xs text-body-sm text-muted">
            <Link href="/" className="hover:text-on-surface transition-colors">
              ← Voltar ao site
            </Link>
            <Link
              href="/login"
              className="font-label text-label-sm text-primary hover:underline"
            >
              Já tenho conta
            </Link>
          </footer>
        </section>
      </div>
    </main>
  );
}

export default function CadastroPage() {
  return (
    <Suspense fallback={null}>
      <CadastroContent />
    </Suspense>
  );
}
