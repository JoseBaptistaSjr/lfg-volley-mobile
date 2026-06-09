import { create } from 'zustand';
import { Alert } from 'react-native';
import { IRating, ICreateRating } from '../types/rating.types';
import * as ratingService from '../services/rating.service';
import { extractApiError } from '../utils/error';

// Store de avaliações pós-partida.
// hasRated é getter — lê estado atual via get(), não modifica.
interface RatingState {
  ratings: IRating[];
  isLoading: boolean;
  fetchRatings: (matchId: string) => Promise<void>;
  submitRating: (matchId: string, data: ICreateRating) => Promise<void>;
  hasRated: (ratedId: string) => boolean;
  clearRatings: () => void;
}

export const useRatingStore = create<RatingState>((set, get) => ({
  ratings: [],
  isLoading: false,

  fetchRatings: async (matchId) => {
    set({ isLoading: true });
    try {
      const ratings = await ratingService.findByMatch(matchId);
      set({ ratings });
    } catch {
      // findByMatch pode retornar 404 se o usuário não participou —
      // ignorar silenciosamente, ratings permanece []
    } finally {
      set({ isLoading: false });
    }
  },

  submitRating: async (matchId, data) => {
    try {
      await ratingService.create(matchId, data);
      // Refrescar para marcar jogador como avaliado
      await get().fetchRatings(matchId);
    } catch (error) {
      Alert.alert('Erro', extractApiError(error, 'Erro ao enviar avaliação'));
      throw error; // Propagar para RatingSection resetar estado local
    }
  },

  // Getter: verifica se o usuário autenticado já avaliou o jogador ratedId
  // nesta sessão (ratings carregados pelo fetchRatings).
  hasRated: (ratedId) =>
    get().ratings.some((r) => r.rated.id === ratedId),

  clearRatings: () => set({ ratings: [] }),
}));
