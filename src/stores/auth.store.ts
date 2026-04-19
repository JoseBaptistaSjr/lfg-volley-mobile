import { create } from 'zustand';
import { IUser } from '../types/user.types';

// Estado de autenticação da aplicação.
// Token e sessão são gerenciados pelo Supabase SDK — esta store
// mantém o estado derivado para uso nos componentes.
// Sem persist middleware na v1 (token gerenciado pelo Supabase).
interface AuthState {
  token: string | null;
  user: IUser | null;
  isAuthenticated: boolean;

  // Actions
  setToken: (token: string | null) => void;
  setUser: (user: IUser | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,

  setToken: (token) =>
    set({ token, isAuthenticated: token !== null }),

  setUser: (user) =>
    set({ user }),

  clearAuth: () =>
    set({ token: null, user: null, isAuthenticated: false }),
}));
