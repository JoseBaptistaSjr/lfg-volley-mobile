import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../stores/auth.store';
import { supabase } from '../config/supabase';

// Hook que centraliza a lógica de redirecionamento baseada em estado de auth.
// Usado exclusivamente pelo _layout.tsx raiz.
//
// Regras de redirecionamento:
// - Não autenticado → /(auth)/login
// - Autenticado + perfil incompleto → /onboarding
// - Autenticado + perfil completo + em rota de auth ou onboarding → /(tabs)/home
export function useAuthRedirect() {
  const router = useRouter();
  const segments = useSegments();
  const {
    isAuthenticated,
    isLoading,
    isProfileComplete,
    profileError,
    setToken,
    clearAuth,
    fetchProfile,
    logout,
    initializeAuth,
  } = useAuthStore();

  // Carrega sessão persistida no boot do app
  useEffect(() => {
    initializeAuth();
  }, []);

  // Escuta mudanças de sessão do Supabase SDK em tempo real.
  // Atualiza o store quando o token é refreshado ou a sessão é encerrada.
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setToken(session?.access_token ?? null);
      if (!session) {
        clearAuth();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Redireciona baseado no estado de autenticação e completude do perfil.
  // isLoading: true no boot para evitar flash de tela incorreta.
  useEffect(() => {
    if (isLoading || profileError) return;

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
  }, [isAuthenticated, isLoading, isProfileComplete, profileError, segments]);

  return { isLoading, profileError, fetchProfile, logout };
}
