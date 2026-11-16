import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../stores/auth.store';
import { supabase } from '../config/supabase';
import { IS_DEMO_MODE } from '../config/demo';

// Hook que centraliza a lógica de redirecionamento baseada em estado de auth.
// Usado exclusivamente pelo _layout.tsx raiz.
//
// Regras de redirecionamento:
// - isSettingPassword true → sem redirect (usuário está criando senha)
// - Não autenticado → /(auth)/login
// - Autenticado + perfil incompleto → /onboarding
// - Autenticado + perfil completo + em rota de entrada → /(tabs)/home
export function useAuthRedirect() {
  const router = useRouter();
  const segments = useSegments();
  const {
    isAuthenticated,
    isLoading,
    isProfileComplete,
    isSettingPassword,
    profileError,
    fetchProfile,
    logout,
    initializeAuth,
  } = useAuthStore();

  // Carrega sessão persistida no boot do app
  // initializeAuth é estável (action do Zustand) — roda uma vez no mount
  useEffect(() => {
    void initializeAuth();
  }, [initializeAuth]);

  // Escuta mudanças de sessão do Supabase SDK em tempo real.
  // IMPORTANTE: usar useAuthStore.getState() dentro do callback para evitar
  // closure stale — isSettingPassword lido do hook seria o valor no momento
  // do mount, não o valor atual.
  useEffect(() => {
    // Sem sessão Supabase no modo demo: o evento inicial (sessão nula) deslogaria o usuário
    if (IS_DEMO_MODE) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      // Ler estado atual em tempo real — evita closure stale
      const store = useAuthStore.getState();

      // SIGNED_OUT ou sessão nula: evento terminal — resetar tudo
      if (event === 'SIGNED_OUT' || !session) {
        store.setSettingPassword(false);
        store.clearAuth();
        return;
      }

      // Durante criação de senha: apenas manter token, sem fetchProfile
      // nem redirect (useEffect de redirect retorna cedo para isSettingPassword)
      if (store.isSettingPassword) {
        store.setToken(session.access_token);
        return;
      }

      // Login com senha: carregar perfil e permitir redirect automático
      if (event === 'SIGNED_IN') {
        store.setToken(session.access_token);
        store.setLoading(true);
        await store.fetchProfile();
        store.setLoading(false);
        return;
      }

      // Token renovado automaticamente pelo SDK: apenas atualizar
      if (event === 'TOKEN_REFRESHED') {
        store.setToken(session.access_token);
        return;
      }

      // INITIAL_SESSION e outros eventos: ignorar silenciosamente
      // (initializeAuth já tratou o boot)
    });

    return () => subscription.unsubscribe();
  }, []);

  // Redireciona baseado no estado de autenticação e completude do perfil.
  useEffect(() => {
    if (isLoading) return;

    // Usuário está no fluxo de criação de senha — sem redirect
    if (isSettingPassword) return;

    const segment = segments[0] as string | undefined;
    const inAuthGroup = segment === '(auth)';
    const inOnboarding = segment === 'onboarding';

    if (!isAuthenticated) {
      if (!inAuthGroup) router.replace('/(auth)/login');
      return;
    }

    if (!isProfileComplete) {
      if (!inOnboarding) router.replace('/onboarding');
      return;
    }

    // Autenticado + perfil completo + ainda em rota de entrada → home
    if (inAuthGroup || inOnboarding) {
      router.replace('/(tabs)/home');
    }
  }, [
    isAuthenticated,
    isLoading,
    isProfileComplete,
    isSettingPassword,
    segments,
    router,
  ]);

  return {
    isLoading,
    profileError,
    fetchProfile,
    logout,
    isAuthenticated,
    isProfileComplete,
  };
}
