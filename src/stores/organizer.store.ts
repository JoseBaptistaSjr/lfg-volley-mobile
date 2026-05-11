import { create } from 'zustand';
import { Alert } from 'react-native';
import * as matchPlayerService from '../services/match-player.service';
import * as matchService from '../services/match.service';
// getState() acessa store fora de componente — evita closure stale
import { useMatchStore } from './match.store';

// Store de ações exclusivas do organizador.
// Usa useMatchStore.getState() para refrescar dados após cada ação.
interface OrganizerState {
  isActionLoading: boolean;
  updatePayment: (matchId: string, userId: string) => Promise<void>;
  removePlayer: (matchId: string, userId: string) => Promise<void>;
  promotePlayer: (matchId: string, userId: string) => Promise<void>;
  cancelMatch: (matchId: string) => Promise<void>;
}

export const useOrganizerStore = create<OrganizerState>((set) => ({
  isActionLoading: false,

  updatePayment: async (matchId, userId) => {
    set({ isActionLoading: true });
    try {
      await matchPlayerService.updatePayment(matchId, userId);
      // Refrescar lista de jogadores — status de pagamento mudou
      await useMatchStore.getState().fetchPlayers(matchId);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } }).response
          ?.data?.message ?? 'Erro ao atualizar pagamento';
      Alert.alert('Erro', message);
    } finally {
      set({ isActionLoading: false });
    }
  },

  removePlayer: async (matchId, userId) => {
    set({ isActionLoading: true });
    try {
      await matchPlayerService.removePlayer(matchId, userId);
      // confirmed_count muda — refrescar match E jogadores
      await Promise.all([
        useMatchStore.getState().fetchOne(matchId),
        useMatchStore.getState().fetchPlayers(matchId),
      ]);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } }).response
          ?.data?.message ?? 'Erro ao remover jogador';
      Alert.alert('Erro', message);
    } finally {
      set({ isActionLoading: false });
    }
  },

  promotePlayer: async (matchId, userId) => {
    set({ isActionLoading: true });
    try {
      await matchPlayerService.promotePlayer(matchId, userId);
      await useMatchStore.getState().fetchPlayers(matchId);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } }).response
          ?.data?.message ?? 'Erro ao promover jogador';
      Alert.alert('Erro', message);
    } finally {
      set({ isActionLoading: false });
    }
  },

  cancelMatch: async (matchId) => {
    set({ isActionLoading: true });
    try {
      await matchService.cancel(matchId);
      // Status muda para CANCELLED — refrescar match
      await useMatchStore.getState().fetchOne(matchId);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } }).response
          ?.data?.message ?? 'Erro ao cancelar partida';
      Alert.alert('Erro', message);
    } finally {
      set({ isActionLoading: false });
    }
  },
}));
