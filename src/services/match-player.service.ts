import api from './api';
import { IMatchPlayer } from '../types/match.types';

// Entra em uma partida. Confirma vaga ou entra na waitlist automaticamente.
export async function join(matchId: string): Promise<IMatchPlayer> {
  const response = await api.post<{ data: IMatchPlayer }>(
    `/matches/${matchId}/players`,
  );
  return response.data.data;
}

// Sai da partida. Promove primeiro da waitlist se era CONFIRMED.
export async function leave(matchId: string): Promise<IMatchPlayer> {
  const response = await api.delete<{ data: IMatchPlayer }>(
    `/matches/${matchId}/players`,
  );
  return response.data.data;
}

// Lista jogadores CONFIRMED e WAITLIST de uma partida.
export async function listPlayers(matchId: string): Promise<IMatchPlayer[]> {
  const response = await api.get<{ data: IMatchPlayer[] }>(
    `/matches/${matchId}/players`,
  );
  return response.data.data;
}

// Alterna o status de pagamento de um jogador (apenas organizador).
export async function updatePayment(
  matchId: string,
  userId: string,
): Promise<IMatchPlayer> {
  const response = await api.patch<{ data: IMatchPlayer }>(
    `/matches/${matchId}/players/${userId}/payment`,
  );
  return response.data.data;
}

// Remove um jogador da partida (apenas organizador).
export async function removePlayer(
  matchId: string,
  userId: string,
): Promise<IMatchPlayer> {
  const response = await api.delete<{ data: IMatchPlayer }>(
    `/matches/${matchId}/players/${userId}`,
  );
  return response.data.data;
}

// Promove manualmente um jogador da waitlist (apenas organizador).
export async function promotePlayer(
  matchId: string,
  userId: string,
): Promise<IMatchPlayer> {
  const response = await api.patch<{ data: IMatchPlayer }>(
    `/matches/${matchId}/players/${userId}/promote`,
  );
  return response.data.data;
}
