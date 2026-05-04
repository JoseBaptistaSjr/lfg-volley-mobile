import api from './api';
import { IRating, ICreateRating } from '../types/rating.types';

// Cria uma avaliação pós-partida para outro jogador.
export async function create(
  matchId: string,
  data: ICreateRating,
): Promise<IRating> {
  const response = await api.post<{ data: IRating }>(
    `/matches/${matchId}/ratings`,
    data,
  );
  return response.data.data;
}

// Retorna avaliações feitas pelo usuário autenticado nesta partida.
// Avaliações cegas: só retorna o que o usuário deu, nunca o que recebeu.
export async function findByMatch(matchId: string): Promise<IRating[]> {
  const response = await api.get<{ data: IRating[] }>(
    `/matches/${matchId}/ratings`,
  );
  return response.data.data;
}
