import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../src/stores/auth.store';
import { supabase } from '../src/config/supabase';

// Layout raiz da aplicação.
// Gerencia redirecionamento baseado em estado de autenticação:
// - Sem sessão → (auth)/login
// - Com sessão → (tabs)/home
export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { isAuthenticated, isLoading, setToken, clearAuth, initializeAuth } =
    useAuthStore();

  // Carrega sessão persistida no boot do app
  useEffect(() => {
    initializeAuth();
  }, []);

  // Escuta mudanças de sessão do Supabase SDK em tempo real.
  // Atualiza o store quando o token é refreshado ou a sessão é encerrada.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setToken(session?.access_token ?? null);

        if (!session) {
          clearAuth();
        }
      },
    );

    // Cleanup: remover listener ao desmontar o componente
    return () => subscription.unsubscribe();
  }, []);

  // Redireciona baseado no estado de autenticação.
  // isLoading: true no boot para evitar flash de tela incorreta.
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)/home');
    }
  }, [isAuthenticated, isLoading, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="match" />
    </Stack>
  );
}
