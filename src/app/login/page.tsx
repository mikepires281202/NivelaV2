"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, useToast } from "@/components/ui";
import { formatSupabaseAuthError } from "@/lib/supabase/auth-errors";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "login" | "signup" | "forgot";
type FeedbackState = { type: "error" | "success"; message: string } | null;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackError = searchParams.get("error");
  const { showToast } = useToast();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formFeedback, setFormFeedback] = useState<FeedbackState>(
    callbackError === "auth_callback_failed"
      ? {
          type: "error",
          message:
            "O link de confirmação expirou ou é inválido. Tente entrar ou solicitar um novo link.",
        }
      : null
  );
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

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          trimmedEmail,
          {
            redirectTo: `${window.location.origin}/auth/callback?next=/login`,
          }
        );
        if (error) {
          const msg = formatSupabaseAuthError(error);
          setFormFeedback({ type: "error", message: msg });
          showToast(msg, "error");
          return;
        }
        const msg =
          "Instruções de redefinição enviadas se o e-mail estiver cadastrado.";
        setFormFeedback({ type: "success", message: msg });
        showToast(msg, "warning");
        setMode("login");
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: { full_name: name.trim() },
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
            "Este e-mail já está cadastrado. Tente entrar na sua conta.";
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
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      if (error) {
        const msg = formatSupabaseAuthError(error);
        setFormFeedback({ type: "error", message: msg });
        showToast(msg, "error");
        return;
      }

      showToast(
        "Acesso autorizado. Redirecionando para o Dashboard.",
        "success"
      );
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      const msg = formatSupabaseAuthError(err);
      setFormFeedback({ type: "error", message: msg });
      showToast(msg, "error");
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
                        setFormFeedback(null);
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
                    setFormFeedback(null);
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
                    setFormFeedback(null);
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

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
