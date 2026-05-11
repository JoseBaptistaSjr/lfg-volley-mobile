import { IMatch, IMatchPlayer } from '../types/match.types';
import { MatchPlayerStatus } from '../constants/enums';

// Verifica se a partida já aconteceu (scheduled_at no passado).
export function isMatchPast(match: IMatch): boolean {
  return new Date(match.scheduled_at) < new Date();
}

// Retorna o match_player do userId com status CONFIRMED ou WAITLIST,
// ou undefined se o usuário não está inscrito ativamente.
export function getActivePlayerInMatch(
  players: IMatchPlayer[],
  userId: string,
): IMatchPlayer | undefined {
  return players.find(
    (p) =>
      p.user.id === userId &&
      (p.status === MatchPlayerStatus.CONFIRMED ||
        p.status === MatchPlayerStatus.WAITLIST),
  );
}

// Retorna apenas os jogadores confirmados.
export function getConfirmedPlayers(players: IMatchPlayer[]): IMatchPlayer[] {
  return players.filter((p) => p.status === MatchPlayerStatus.CONFIRMED);
}

// Retorna apenas os jogadores na lista de espera, ordenados por posição.
export function getWaitlistPlayers(players: IMatchPlayer[]): IMatchPlayer[] {
  return players
    .filter((p) => p.status === MatchPlayerStatus.WAITLIST)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}
