import { create } from 'zustand';
import { IMatch, IMatchPlayer } from '../types/match.types';
import { PlayerLevel } from '../constants/enums';
import * as matchService from '../services/match.service';
import * as matchPlayerService from '../services/match-player.service';

interface MatchFilters {
  radius_km: number;
  level: PlayerLevel | null;
}

interface MatchMeta {
  page: number;
  limit: number;
  total: number;
}

// Estado de partidas da aplicação.
// A localização NÃO é armazenada — componente passa lat/lng em cada chamada.
// Sem persist middleware na v1.
interface MatchState {
  matches: IMatch[];
  meta: MatchMeta | null;
  selectedMatch: IMatch | null;
  players: IMatchPlayer[];
  isLoading: boolean;
  error: string | null;
  filters: MatchFilters;

  // Busca partidas próximas com filtros atuais, página 1 (REPLACE)
  fetchNearby: (latitude: number, longitude: number) => Promise<void>;
  // Busca próxima página e APPENDA ao array existente
  fetchMore: (latitude: number, longitude: number) => Promise<void>;
  // Busca e armazena uma partida pelo id
  fetchOne: (matchId: string) => Promise<void>;
  // Limpa partida selecionada e jogadores
  clearSelected: () => void;
  // Atualiza um filtro. NÃO dispara fetchNearby — componente é responsável
  setFilter: <K extends keyof MatchFilters>(
    key: K,
    value: MatchFilters[K],
  ) => void;
  // Restaura filtros para valores padrão
  resetFilters: () => void;
  fetchPlayers: (matchId: string) => Promise<void>;
  joinMatch: (matchId: string) => Promise<void>;
  leaveMatch: (matchId: string) => Promise<void>;
}

const DEFAULT_FILTERS: MatchFilters = {
  radius_km: 10,
  level: null,
};

export const useMatchStore = create<MatchState>((set, get) => ({
  matches: [],
  meta: null,
  selectedMatch: null,
  players: [],
  isLoading: false,
  error: null,
  filters: { ...DEFAULT_FILTERS },

  fetchNearby: async (latitude, longitude) => {
    set({ isLoading: true, error: null });

    try {
      const { filters } = get();
      const result = await matchService.findNearby({
        latitude,
        longitude,
        radius_km: filters.radius_km,
        ...(filters.level ? { level: filters.level } : {}),
        page: 1,
      });

      // REPLACE: substituir lista completa (nova busca ou filtro alterado)
      set({ matches: result.data, meta: result.meta });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao buscar partidas';
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchMore: async (latitude, longitude) => {
    const { isLoading, meta, matches, filters } = get();

    // Guard: sem mais páginas, já carregando, ou sem meta
    if (!meta || isLoading || meta.page * meta.limit >= meta.total) return;

    set({ isLoading: true, error: null });

    try {
      const result = await matchService.findNearby({
        latitude,
        longitude,
        radius_km: filters.radius_km,
        ...(filters.level ? { level: filters.level } : {}),
        page: meta.page + 1,
      });

      // APPEND: adicionar ao array existente
      set({
        matches: [...matches, ...result.data],
        meta: result.meta,
      });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao carregar mais';
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchOne: async (matchId) => {
    set({ isLoading: true, error: null });

    try {
      const match = await matchService.findOne(matchId);
      set({ selectedMatch: match });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao buscar partida';
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },

  clearSelected: () => set({ selectedMatch: null, players: [] }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

  fetchPlayers: async (matchId) => {
    try {
      const players = await matchPlayerService.listPlayers(matchId);
      set({ players });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao carregar jogadores';
      set({ error: message });
    }
  },

  joinMatch: async (matchId) => {
    set({ isLoading: true, error: null });

    try {
      await matchPlayerService.join(matchId);
      // Recarregar match + players para refletir confirmed_count e status
      const [match, players] = await Promise.all([
        matchService.findOne(matchId),
        matchPlayerService.listPlayers(matchId),
      ]);
      set({ selectedMatch: match, players });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao entrar na partida';
      set({ error: message });
      throw error; // Propagar para o componente exibir Alert
    } finally {
      set({ isLoading: false });
    }
  },

  leaveMatch: async (matchId) => {
    set({ isLoading: true, error: null });

    try {
      await matchPlayerService.leave(matchId);
      const [match, players] = await Promise.all([
        matchService.findOne(matchId),
        matchPlayerService.listPlayers(matchId),
      ]);
      set({ selectedMatch: match, players });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao sair da partida';
      set({ error: message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));
