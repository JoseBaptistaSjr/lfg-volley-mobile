import { create } from 'zustand';
import { IUser } from '../types/user.types';
import { logout as authLogout } from '../services/auth.service';
import { supabase } from '../config/supabase';

// Estado de autenticação da aplicação.
// A sessão é gerenciada pelo Supabase SDK via SecureStore.
// Esta store reflete o estado derivado para uso nos componentes.
// Sem persist middleware na v1 — Supabase SDK gerencia a persistência.
interface AuthState {
  token: string | null;
  user: IUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setToken: (token: string | null) => void;
  setUser: (user: IUser | null) => void;
  setLoading: (loading: boolean) => void;
  clearAuth: () => void;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: true, // true no boot para evitar flash de tela de login

  setToken: (token) =>
    set({ token, isAuthenticated: token !== null }),

  setUser: (user) =>
    set({ user }),

  setLoading: (loading) =>
    set({ isLoading: loading }),

  clearAuth: () =>
    set({ token: null, user: null, isAuthenticated: false }),

  // Encerra sessão no Supabase e limpa o estado local
  logout: async () => {
    await authLogout();
    set({ token: null, user: null, isAuthenticated: false });
  },

  // Carrega a sessão persistida no boot do app.
  // Chamado uma vez no _layout.tsx raiz.
  initializeAuth: async () => {
    set({ isLoading: true });

    const { data } = await supabase.auth.getSession();
    const session = data.session;

    set({
      token: session?.access_token ?? null,
      isAuthenticated: !!session,
      isLoading: false,
    });
  },
}));
