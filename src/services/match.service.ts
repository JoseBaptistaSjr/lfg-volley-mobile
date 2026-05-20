import api from './api';
import { IMatch, ICreateMatch, IUpdateMatch } from '../types/match.types';
import { IPaginatedResponse } from '../types/common.types';
import { PlayerLevel, MatchStatus } from '../constants/enums';

// Parâmetros de busca para listagem de partidas por raio.
interface FindNearbyParams {
  latitude: number;
  longitude: number;
  radius_km?: number;
  level?: PlayerLevel;
  status?: MatchStatus;
  page?: number;
  limit?: number;
}

// Cria uma nova partida.
export async function create(data: ICreateMatch): Promise<IMatch> {
  const response = await api.post<{ data: IMatch }>('/matches', data);
  return response.data.data;
}

// Busca partidas próximas por raio com filtros opcionais.
// Retorna response.data inteiro (IPaginatedResponse) — inclui data[] + meta.
export async function findNearby(
  params: FindNearbyParams,
): Promise<IPaginatedResponse<IMatch>> {
  const response = await api.get<IPaginatedResponse<IMatch>>('/matches', {
    params,
  });
  return response.data;
}

// Retorna detalhes de uma partida pelo id.
export async function findOne(matchId: string): Promise<IMatch> {
  const response = await api.get<{ data: IMatch }>(`/matches/${matchId}`);
  return response.data.data;
}

// Atualiza campos de uma partida (apenas organizador).
export async function update(
  matchId: string,
  data: IUpdateMatch,
): Promise<IMatch> {
  const response = await api.patch<{ data: IMatch }>(
    `/matches/${matchId}`,
    data,
  );
  return response.data.data;
}

// Cancela uma partida (apenas organizador). Status → CANCELLED.
export async function cancel(matchId: string): Promise<IMatch> {
  const response = await api.delete<{ data: IMatch }>(`/matches/${matchId}`);
  return response.data.data;
}

// Retorna partidas organizadas pelo usuário autenticado, ordenadas por data.
// Inclui todos os status (histórico completo).
export async function findOrganized(params?: {
  page?: number;
  limit?: number;
}): Promise<IPaginatedResponse<IMatch>> {
  const response = await api.get<IPaginatedResponse<IMatch>>(
    '/matches/organized',
    { params },
  );
  return response.data;
}

// Retorna partidas em que o usuário é jogador ativo (CONFIRMED ou WAITLIST).
export async function findParticipating(params?: {
  page?: number;
  limit?: number;
}): Promise<IPaginatedResponse<IMatch>> {
  const response = await api.get<IPaginatedResponse<IMatch>>(
    '/matches/participating',
    { params },
  );
  return response.data;
}
