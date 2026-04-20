import { supabase } from '../config/supabase';
import { Session } from '@supabase/supabase-js';

// Serviço de autenticação. Encapsula todas as chamadas ao Supabase Auth.
// Componentes e stores chamam este service — nunca o supabase diretamente.

// Envia magic link com código OTP para o email informado.
// O usuário recebe um email com um link e/ou código de 6 dígitos.
export async function sendMagicLink(email: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      // shouldCreateUser: true permite criar conta no primeiro acesso
      shouldCreateUser: true,
    },
  });

  if (error) {
    throw new Error(error.message);
  }
}

// Verifica o código OTP recebido por email e inicia a sessão.
// Retorna a sessão ativa em caso de sucesso.
export async function verifyOtp(
  email: string,
  token: string,
): Promise<Session> {
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'email',
  });

  if (error || !data.session) {
    throw new Error(error?.message ?? 'Código inválido ou expirado');
  }

  return data.session;
}

// Encerra a sessão atual e limpa o SecureStore.
export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}

// Retorna a sessão ativa ou null se não há sessão.
export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  return data.session;
}
