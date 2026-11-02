import { supabase } from '../config/supabase';
import { clearDemoToken, IS_DEMO_MODE } from '../config/demo';
import { Session } from '@supabase/supabase-js';
import { translateAuthError } from '../utils/auth-messages';

// Serviço de autenticação. Encapsula todas as chamadas ao Supabase Auth.
// Componentes e stores chamam este service — nunca o supabase diretamente.

// Envia código OTP para verificação de email no fluxo de registro.
// OTP não é mais usado como método de login — apenas para verificar o email no cadastro.
export async function sendVerificationOtp(email: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true },
  });

  if (error) throw new Error(translateAuthError(error.message));
}

// Verifica o código OTP recebido por email e inicia a sessão temporária.
// Usado apenas no fluxo de registro, antes de criar a senha.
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
    throw new Error(
      translateAuthError(error?.message ?? 'Código inválido ou expirado'),
    );
  }

  return data.session;
}

// Autentica com email e senha existentes.
// Após sucesso, onAuthStateChange dispara SIGNED_IN — o redirect é automático.
export async function signIn(email: string, password: string): Promise<void> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session) {
    throw new Error(
      translateAuthError(error?.message ?? 'Email ou senha inválidos.'),
    );
  }
}

// Define ou atualiza a senha do usuário autenticado.
// Usado no fluxo de registro (create-password) após verificação de OTP.
export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });

  if (error) throw new Error(translateAuthError(error.message));
}

// Envia email de recuperação de senha.
// O reset acontece no browser — o app não trata o callback.
export async function resetPassword(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email);

  if (error) throw new Error(translateAuthError(error.message));
}

// Encerra a sessão atual e limpa o SecureStore.
export async function logout(): Promise<void> {
  if (IS_DEMO_MODE) return clearDemoToken();

  const { error } = await supabase.auth.signOut();

  if (error) throw new Error(translateAuthError(error.message));
}
