import { create } from 'zustand';
import { IMatch } from '../types/match.types';
import {
  findOrganized,
  findParticipating,
} from '../services/match.service';

interface MyMatchesState {
  organized: IMatch[];
  participating: IMatch[];
  isLoading: boolean;
  error: string | null;
  fetchOrganized: () => Promise<void>;
  fetchParticipating: () => Promise<void>;
  fetchAll: () => Promise<void>;
}

export const useMyMatchesStore = create<MyMatchesState>((set) => ({
  organized: [],
  participating: [],
  isLoading: false,
  error: null,

  fetchOrganized: async () => {
    set({ isLoading: true, error: null });
    try {
      const result = await findOrganized({ page: 1, limit: 50 });
      set({ organized: result.data });
    } catch (error) {
      set({
        error:
          (error as { message?: string }).message ??
          'Erro ao carregar partidas organizadas',
      });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchParticipating: async () => {
    set({ isLoading: true, error: null });
    try {
      const result = await findParticipating({ page: 1, limit: 50 });
      set({ participating: result.data });
    } catch (error) {
      set({
        error:
          (error as { message?: string }).message ??
          'Erro ao carregar partidas participando',
      });
    } finally {
      set({ isLoading: false });
    }
  },

  // Carrega ambas em paralelo. Se a rede cair, ambas falham juntas.
  fetchAll: async () => {
    set({ isLoading: true, error: null });
    try {
      const [organizedRes, participatingRes] = await Promise.all([
        findOrganized({ page: 1, limit: 50 }),
        findParticipating({ page: 1, limit: 50 }),
      ]);
      set({
        organized: organizedRes.data,
        participating: participatingRes.data,
      });
    } catch (error) {
      set({
        error:
          (error as { message?: string }).message ??
          'Erro ao carregar partidas',
      });
    } finally {
      set({ isLoading: false });
    }
  },
}));
