import { create } from 'zustand';
import { IUser } from '../types/user.types';
import { logout as authLogout } from '../services/auth.service';
import { getMe } from '../services/user.service';
import { deactivateToken } from '../services/notification.service';
import { peekDeviceId } from '../utils/device-id';
import { supabase } from '../config/supabase';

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
// A sessão é armazenada pelo Supabase SDK via SecureStore — sem middleware adicional na v1.
interface AuthState {
  token: string | null;
  user: IUser | null;
  isAuthenticated: boolean;
  isProfileComplete: boolean;
  isLoading: boolean;
  isSettingPassword: boolean; // true durante fluxo register: verify → create-password
  profileError: string | null;

  setToken: (token: string | null) => void;
  setUser: (user: IUser | null) => void;
  setLoading: (value: boolean) => void;
  setSettingPassword: (value: boolean) => void;
  clearAuth: () => void;
  logout: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isProfileComplete: false,
  isLoading: true,
  isSettingPassword: false,
  profileError: null,

  setToken: (token) => set({ token, isAuthenticated: token !== null }),

  setUser: (user) =>
    set({ user, isProfileComplete: computeIsProfileComplete(user) }),

  setLoading: (value) => set({ isLoading: value }),

  setSettingPassword: (value) => set({ isSettingPassword: value }),

  clearAuth: () =>
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isProfileComplete: false,
      isSettingPassword: false, // sempre resetar ao limpar auth
      profileError: null,
    }),

  logout: async () => {
    // Desativa o push token ANTES do signOut: a request usa o JWT do Supabase
    // (injetado pelo interceptor) e após o signOut a sessão deixaria de existir.
    // Falha aqui não deve impedir o logout nem exibir erro ao usuário.
    try {
      const deviceId = await peekDeviceId();
      if (deviceId) {
        await deactivateToken(deviceId);
      }
    } catch {
      // Desativação de push é best-effort — ignora falhas (ex.: backend offline).
    }

    await authLogout();
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isProfileComplete: false,
      isSettingPassword: false, // sempre resetar ao fazer logout
      profileError: null,
    });
  },

  fetchProfile: async () => {
    set({ profileError: null });

    try {
      const user = await getMe();
      get().setUser(user);
    } catch (error) {
      set({
        profileError: (error as Error).message ?? 'Erro ao carregar perfil',
      });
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

      if (session) {
        await get().fetchProfile();
      }
    } finally {
      set({ isLoading: false });
    }
  },
}));
