export function formatSupabaseAuthError(error: unknown): string {
  const rawMessage =
    typeof error === "string"
      ? error
      : error && typeof error === "object" && "message" in error
        ? String((error as { message?: unknown }).message ?? "")
        : "";

  const rawCode =
    error && typeof error === "object" && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";

  const normalized = `${rawMessage} ${rawCode}`.toLowerCase();

  if (
    normalized.includes("email rate limit exceeded") ||
    normalized.includes("over_email_send_rate_limit")
  ) {
    return "Limite temporário de envio de e-mails atingido no Supabase. Aguarde alguns minutos ou desative 'Confirm email' em Authentication → Providers → Email no painel do Supabase.";
  }

  if (
    normalized.includes("user already registered") ||
    normalized.includes("already been registered")
  ) {
    return "Este e-mail já está cadastrado. Tente entrar na sua conta.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada e spam.";
  }

  if (normalized.includes("invalid login credentials")) {
    return "E-mail ou senha inválidos.";
  }

  if (
    normalized.includes("password should be at least") ||
    normalized.includes("weak_password")
  ) {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }

  if (
    normalized.includes("invalid email") ||
    normalized.includes("unable to validate email")
  ) {
    return "Informe um endereço de e-mail válido.";
  }

  if (
    normalized.includes("failed to fetch") ||
    normalized.includes("fetch failed") ||
    normalized.includes("networkerror")
  ) {
    return "Não foi possível conectar ao Supabase. Verifique sua conexão e as variáveis de ambiente.";
  }

  if (rawMessage.trim()) {
    return rawMessage;
  }

  return "Não foi possível concluir a operação. Tente novamente.";
}
