import { create } from 'zustand';
import { IMatch, IMatchPlayer } from '../types/match.types';
import { PlayerLevel } from '../constants/enums';
import * as matchService from '../services/match.service';
import * as matchPlayerService from '../services/match-player.service';
import { extractApiError } from '../utils/error';

interface MatchFilters {
  radius_km: number;
  level: PlayerLevel | null;
}

interface MatchMeta {
  page: number;
  limit: number;
  total: number;
}

interface Coords {
  latitude: number;
  longitude: number;
}

// Estado de partidas da aplicação.
// A localização NÃO é armazenada — componente passa lat/lng em cada chamada.
// Sem persist middleware na v1.
//
// Cada contexto tem seu próprio indicador de carregamento, para que uma ação
// (ex.: entrar na partida) não acione o spinner de outra (ex.: pull-to-refresh).
interface MatchState {
  // Listagem (Home)
  matches: IMatch[];
  meta: MatchMeta | null;
  filters: MatchFilters;
  isLoadingList: boolean; // primeira carga ou troca de filtro
  isRefreshingList: boolean; // pull-to-refresh com lista já exibida
  isLoadingMore: boolean; // paginação
  listError: string | null;

  // Detalhe da partida
  selectedMatch: IMatch | null;
  players: IMatchPlayer[];
  isLoadingDetail: boolean; // primeira carga do detalhe
  isRefreshingDetail: boolean; // pull-to-refresh do detalhe
  isMutating: boolean; // entrar/sair em andamento
  detailError: string | null;

  // Busca partidas próximas, página 1 (REPLACE).
  // refresh: mantém a lista na tela e usa o indicador de pull-to-refresh.
  // silent: atualiza sem indicador (ex.: ao voltar para a aba).
  fetchNearby: (
    coords: Coords,
    options?: { refresh?: boolean; silent?: boolean },
  ) => Promise<void>;
  // Busca a próxima página e APPENDA à lista
  fetchMore: (coords: Coords) => Promise<void>;
  // Atualiza um filtro. NÃO dispara fetchNearby — componente é responsável
  setFilter: <K extends keyof MatchFilters>(
    key: K,
    value: MatchFilters[K],
  ) => void;
  resetFilters: () => void;

  // Carrega partida + jogadores. Com refresh: true, não esconde o conteúdo
  // atual (pull-to-refresh). Sem selectedMatch carregado, é a carga inicial.
  loadDetail: (
    matchId: string,
    options?: { refresh?: boolean },
  ) => Promise<void>;
  // Recarrega partida + jogadores em segundo plano (após ações).
  // Falhas são silenciosas — os dados exibidos continuam válidos.
  syncDetail: (matchId: string) => Promise<void>;
  clearSelected: () => void;

  // Retornam o registro do jogador para a tela informar CONFIRMED/WAITLIST.
  // Erros são propagados para o componente exibir o Alert.
  joinMatch: (matchId: string) => Promise<IMatchPlayer>;
  leaveMatch: (matchId: string) => Promise<IMatchPlayer>;
}

const DEFAULT_FILTERS: MatchFilters = {
  radius_km: 10,
  level: null,
};

// Identificador da última busca da listagem. Respostas de buscas anteriores
// (ex.: usuário trocou o filtro rápido) são descartadas ao chegar.
let listRequestId = 0;

// Partida aberta na tela de detalhe. Respostas de outra partida (usuário
// navegou enquanto a request estava em andamento) são descartadas.
let activeDetailId: string | null = null;

export const useMatchStore = create<MatchState>((set, get) => {
  const buildParams = (coords: Coords, page: number) => {
    const { filters } = get();
    return {
      ...coords,
      radius_km: filters.radius_km,
      ...(filters.level ? { level: filters.level } : {}),
      page,
    };
  };

  // Busca partida e jogadores juntos, descartando respostas de uma partida
  // que não é mais a exibida.
  const fetchDetail = async (matchId: string) => {
    const [match, players] = await Promise.all([
      matchService.findOne(matchId),
      matchPlayerService.listPlayers(matchId),
    ]);
    if (activeDetailId !== matchId) return;
    set({ selectedMatch: match, players });
  };

  return {
    matches: [],
    meta: null,
    filters: { ...DEFAULT_FILTERS },
    isLoadingList: false,
    isRefreshingList: false,
    isLoadingMore: false,
    listError: null,

    selectedMatch: null,
    players: [],
    isLoadingDetail: false,
    isRefreshingDetail: false,
    isMutating: false,
    detailError: null,

    fetchNearby: async (coords, options) => {
      const requestId = ++listRequestId;
      const loadingKey = options?.silent
        ? null
        : options?.refresh
          ? 'isRefreshingList'
          : 'isLoadingList';
      set(loadingKey ? { [loadingKey]: true, listError: null } : {});

      try {
        const result = await matchService.findNearby(buildParams(coords, 1));
        if (requestId !== listRequestId) return;
        set({ matches: result.data, meta: result.meta });
      } catch (error) {
        if (requestId !== listRequestId) return;
        set({ listError: extractApiError(error, 'Erro ao buscar partidas') });
      } finally {
        if (loadingKey && requestId === listRequestId) {
          set({ [loadingKey]: false });
        }
      }
    },

    fetchMore: async (coords) => {
      const { meta, isLoadingMore, isLoadingList } = get();

      // Guard: sem meta, já carregando ou sem mais páginas
      if (!meta || isLoadingMore || isLoadingList) return;
      if (meta.page * meta.limit >= meta.total) return;

      const requestId = listRequestId;
      set({ isLoadingMore: true });

      try {
        const result = await matchService.findNearby(
          buildParams(coords, meta.page + 1),
        );
        // Uma nova busca (filtro/refresh) começou no meio — descartar página
        if (requestId !== listRequestId) return;
        set((state) => ({
          matches: [...state.matches, ...result.data],
          meta: result.meta,
        }));
      } catch (error) {
        set({ listError: extractApiError(error, 'Erro ao carregar mais') });
      } finally {
        set({ isLoadingMore: false });
      }
    },

    setFilter: (key, value) =>
      set((state) => ({
        filters: { ...state.filters, [key]: value },
      })),

    resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

    loadDetail: async (matchId, options) => {
      // Trocar de partida: limpar a anterior para não exibi-la por engano
      if (activeDetailId !== matchId) {
        activeDetailId = matchId;
        set({ selectedMatch: null, players: [] });
      }

      const loadingKey = options?.refresh
        ? 'isRefreshingDetail'
        : 'isLoadingDetail';
      set({ [loadingKey]: true, detailError: null });

      try {
        await fetchDetail(matchId);
      } catch (error) {
        if (activeDetailId !== matchId) return;
        set({ detailError: extractApiError(error, 'Erro ao buscar partida') });
      } finally {
        if (activeDetailId === matchId) set({ [loadingKey]: false });
      }
    },

    syncDetail: async (matchId) => {
      try {
        await fetchDetail(matchId);
      } catch {
        // Silencioso: a ação principal já foi concluída e reportada
      }
    },

    clearSelected: () => {
      activeDetailId = null;
      set({
        selectedMatch: null,
        players: [],
        detailError: null,
        isLoadingDetail: false,
        isRefreshingDetail: false,
      });
    },

    joinMatch: async (matchId) => {
      set({ isMutating: true });
      try {
        const player = await matchPlayerService.join(matchId);
        // confirmed_count, status da partida e lista mudam
        await get().syncDetail(matchId);
        return player;
      } finally {
        set({ isMutating: false });
      }
    },

    leaveMatch: async (matchId) => {
      set({ isMutating: true });
      try {
        const player = await matchPlayerService.leave(matchId);
        await get().syncDetail(matchId);
        return player;
      } finally {
        set({ isMutating: false });
      }
    },
  };
});
