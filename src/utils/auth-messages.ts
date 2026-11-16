// Mapeamento de mensagens de erro do Supabase Auth para PT-BR.
// As strings do SDK são em inglês e não devem chegar ao usuário final.
// Usar correspondência parcial (includes) para tolerar variações de capitalização
// e mensagens compostas que o Supabase possa emitir.

const AUTH_ERROR_MAP: { match: string; message: string }[] = [
  {
    match: 'invalid login credentials',
    message: 'Email ou senha inválidos.',
  },
  {
    match: 'email not confirmed',
    message:
      'Seu email ainda não foi confirmado. Verifique sua caixa de entrada.',
  },
  {
    match: 'user already registered',
    message: 'Este email já está cadastrado. Tente fazer login.',
  },
  {
    match: 'token has expired or is invalid',
    message: 'O código expirou ou é inválido. Solicite um novo código.',
  },
  {
    match: 'auth session missing',
    message: 'Sessão expirada. Solicite um novo código.',
  },
  {
    // "For security purposes, you can only request this after X seconds."
    match: 'for security purposes',
    message:
      'Muitas tentativas. Aguarde alguns instantes antes de tentar novamente.',
  },
  {
    match: 'email rate limit exceeded',
    message:
      'Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.',
  },
  {
    match: 'rate limit',
    message:
      'Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.',
  },
  {
    match: 'too many requests',
    message:
      'Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.',
  },
  {
    match: 'user not found',
    message: 'Email não encontrado. Verifique o email ou crie uma conta.',
  },
  {
    match: 'invalid otp',
    message: 'Código inválido. Verifique e tente novamente.',
  },
  {
    match: 'new password should be different',
    message: 'A nova senha deve ser diferente da senha atual.',
  },
  {
    match: 'password should be at least',
    message: 'A senha deve ter pelo menos 6 caracteres.',
  },
];

export function translateAuthError(message: string, fallback?: string): string {
  const lower = message.toLowerCase();

  for (const entry of AUTH_ERROR_MAP) {
    if (lower.includes(entry.match)) {
      return entry.message;
    }
  }

  return fallback ?? message;
}
