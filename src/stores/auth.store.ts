import { create } from 'zustand';
import { IUser } from '../types/user.types';
import { logout as authLogout, getSession } from '../services/auth.service';
import { getMe } from '../services/user.service';
import { supabase } from '../config/supabase';

// Calcula se o perfil do usuário está completo.
// Critério: cidade, nível E pelo menos uma posição preenchidos.
function computeIsProfileComplete(user: IUser | null): boolean {
  if (!user) return false;
  return (
    user.city !== null &&
    user.self_level !== null &&
    user.positions !== null &&
    user.positions.length > 0
  );
}

// Estado de autenticação e perfil da aplicação.
// A sessão é gerenciada pelo Supabase SDK via SecureStore.
// Esta store reflete o estado derivado para uso nos componentes.
// Sem persist middleware na v1 — Supabase SDK gerencia a persistência.
interface AuthState {
  token: string | null;
  user: IUser | null;
  isAuthenticated: boolean;
  isProfileComplete: boolean;
  isLoading: boolean;
  profileError: string | null;

  // Actions
  setToken: (token: string | null) => void;
  // setUser recalcula isProfileComplete automaticamente
  setUser: (user: IUser | null) => void;
  clearAuth: () => void;
  logout: () => Promise<void>;
  // Busca perfil do backend e atualiza store.
  // Limpa profileError antes de tentar.
  fetchProfile: () => Promise<void>;
  // Carrega sessão persistida no boot do app.
  // isLoading permanece true até fetchProfile resolver ou falhar.
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isProfileComplete: false,
  isLoading: true,
  profileError: null,

  setToken: (token) =>
    set({ token, isAuthenticated: token !== null }),

  setUser: (user) =>
    set({
      user,
      isProfileComplete: computeIsProfileComplete(user),
    }),

  clearAuth: () =>
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isProfileComplete: false,
      profileError: null,
    }),

  logout: async () => {
    await authLogout();
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isProfileComplete: false,
      profileError: null,
    });
  },

  fetchProfile: async () => {
    // Limpar erro anterior antes de tentar
    set({ profileError: null });

    try {
      const user = await getMe();
      get().setUser(user);
    } catch (error) {
      const message =
        (error as Error).message ?? 'Erro ao carregar perfil';
      set({ profileError: message });
    }
  },

  initializeAuth: async () => {
    set({ isLoading: true });

    try {
      const { data } = await supabase.auth.getSession();
      const session = data.session;

      set({
        token: session?.access_token ?? null,
        isAuthenticated: !!session,
      });

      // Só busca perfil se há sessão ativa
      if (session) {
        await get().fetchProfile();
      }
    } finally {
      // isLoading: false somente após fetchProfile resolver ou falhar
      set({ isLoading: false });
    }
  },
}));
