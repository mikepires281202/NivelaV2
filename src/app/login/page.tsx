"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, useToast } from "@/components/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "login" | "signup" | "forgot";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  const validate = () => {
    const next: { name?: string; email?: string; password?: string } = {};
    if (mode === "signup" && !name.trim()) {
      next.name = "Informe seu nome completo.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Informe um e-mail válido.";
    }
    if (mode !== "forgot") {
      if (!password) {
        next.password = "Informe sua senha de acesso.";
      } else if (mode === "signup" && password.length < 6) {
        next.password = "A senha deve ter pelo menos 6 caracteres.";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (!isSupabaseConfigured()) {
      showToast(
        "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY em .env.local.",
        "error"
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/login`,
          }
        );
        if (error) {
          showToast(error.message, "error");
          return;
        }
        showToast(
          "Instruções de redefinição enviadas se o e-mail estiver cadastrado.",
          "warning"
        );
        setMode("login");
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
          },
        });
        if (error) {
          showToast(error.message, "error");
          return;
        }
        if (data.session) {
          showToast("Conta criada com sucesso! Redirecionando...", "success");
          router.push("/dashboard");
          router.refresh();
        } else {
          showToast(
            "Conta criada! Verifique seu e-mail para confirmar o cadastro.",
            "success"
          );
          setMode("login");
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        showToast("E-mail ou senha inválidos.", "error");
        return;
      }

      showToast(
        "Acesso autorizado. Redirecionando para o Dashboard.",
        "success"
      );
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const heading =
    mode === "login"
      ? "Acessar sua conta"
      : mode === "signup"
        ? "Criar nova conta"
        : "Recuperar senha";

  return (
    <main className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-md">
      <div className="w-full max-w-md flex flex-col gap-md">
        <section
          aria-labelledby="login-heading"
          className="bg-surface border border-border rounded-lg p-lg flex flex-col gap-md"
        >
          <header className="flex flex-col gap-xs">
            <span className="font-headline text-headline-lg text-on-surface tracking-tight">
              NIVELA
            </span>
            <h1
              id="login-heading"
              className="font-headline text-headline-md text-on-surface pt-xs"
            >
              {heading}
            </h1>
            {mode === "forgot" && (
              <p className="font-body text-body-sm text-muted">
                Informe o e-mail da sua conta para receber o link de
                redefinição.
              </p>
            )}
          </header>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-sm"
            noValidate
          >
            {mode === "signup" && (
              <Input
                id="signup-name"
                label="Nome completo"
                type="text"
                autoComplete="name"
                placeholder="Ex.: Marina Costa"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
            )}

            <Input
              id="login-email"
              label="E-mail"
              type="email"
              autoComplete="email"
              placeholder="nome@empresa.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />

            {mode !== "forgot" && (
              <div className="flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-xs">
                  <label
                    htmlFor="login-password"
                    className="font-label text-label-lg text-on-surface"
                  >
                    Senha
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setErrors({});
                        setMode("forgot");
                      }}
                      className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                    >
                      Esqueci minha senha
                    </button>
                  )}
                </div>
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  placeholder="••••••••"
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
              </div>
            )}

            <div className="pt-xs">
              <Button
                type="submit"
                loading={loading}
                className="w-full"
                icon={loading ? "progress_activity" : undefined}
              >
                {loading
                  ? "Processando..."
                  : mode === "login"
                    ? "Entrar"
                    : mode === "signup"
                      ? "Criar conta"
                      : "Enviar link de redefinição"}
              </Button>
            </div>
          </form>

          <footer className="pt-sm border-t border-border/40 flex items-center justify-center gap-xs">
            {mode === "login" ? (
              <p className="font-body text-body-sm text-muted">
                Ainda não tem conta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setMode("signup");
                  }}
                  className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                >
                  Criar conta
                </button>
              </p>
            ) : (
              <p className="font-body text-body-sm text-muted">
                Já possui acesso?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setMode("login");
                  }}
                  className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                >
                  Voltar para o login
                </button>
              </p>
            )}
          </footer>
        </section>
      </div>
    </main>
  );
}
