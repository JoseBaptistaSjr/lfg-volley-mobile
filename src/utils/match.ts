import { IMatch, IMatchPlayer } from '../types/match.types';
import { MatchPlayerStatus, MatchStatus } from '../constants/enums';

// Custo por jogador no formato brasileiro: 15.5 → "R$ 15,50"; null ou 0 → "Gratuita".
// Montado à mão em vez de Intl.NumberFormat de moeda, cuja saída (espaço comum ou
// não separável) varia entre Hermes e Node.
export function formatCost(cost: number | null | undefined): string {
  if (!cost) return 'Gratuita';
  const [int, cents] = cost.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${grouped},${cents}`;
}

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

// Sair agora conta furo (no-show)? Mesma regra do backend: só para
// CONFIRMED, quando já passou do prazo de cancelamento sem penalidade.
export function isLeavePenalized(
  match: IMatch,
  player: IMatchPlayer,
  now: Date = new Date(),
): boolean {
  if (player.status !== MatchPlayerStatus.CONFIRMED) return false;
  const deadline =
    new Date(match.scheduled_at).getTime() -
    match.cancel_deadline_hours * 60 * 60 * 1000;
  return now.getTime() > deadline;
}

// Avaliações: só para quem jogou (CONFIRMED) em partida que já aconteceu
// e chegou a ser confirmada. Waitlist não jogou — o backend retornaria 404.
export function canRateMatch(
  match: IMatch,
  player: IMatchPlayer | undefined,
  now: Date = new Date(),
): boolean {
  return (
    !!player &&
    player.status === MatchPlayerStatus.CONFIRMED &&
    new Date(match.scheduled_at) < now &&
    (match.status === MatchStatus.CONFIRMED ||
      match.status === MatchStatus.CLOSED)
  );
}

// Mensagem exibida após entrar na partida, conforme o resultado do backend.
export function describeJoinResult(player: IMatchPlayer): {
  title: string;
  message: string;
} {
  if (player.status === MatchPlayerStatus.WAITLIST) {
    return {
      title: 'Você está na lista de espera',
      message: `Sua posição na fila é ${player.position ?? '-'}. Avisaremos se abrir uma vaga.`,
    };
  }
  return {
    title: 'Você entrou na partida!',
    message: 'Sua vaga está confirmada.',
  };
}
