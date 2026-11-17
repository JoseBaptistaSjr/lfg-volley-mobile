import {
  canRateMatch,
  describeJoinResult,
  formatCost,
  getActivePlayerInMatch,
  getWaitlistPlayers,
  isLeavePenalized,
  isMatchPast,
} from './match';
import { makeMatch, makePlayer } from '../test/factories';
import { MatchPlayerStatus, MatchStatus } from '../constants/enums';

const HOUR = 60 * 60 * 1000;
const scheduled = new Date('2026-12-20T13:00:00Z');
const hoursBefore = (h: number) => new Date(scheduled.getTime() - h * HOUR);

describe('regras de partida', () => {
  const match = makeMatch({
    scheduled_at: scheduled.toISOString(),
    cancel_deadline_hours: 2,
  });

  describe('isLeavePenalized', () => {
    const confirmed = makePlayer({ status: MatchPlayerStatus.CONFIRMED });

    it('não penaliza dentro do prazo de cancelamento', () => {
      expect(isLeavePenalized(match, confirmed, hoursBefore(3))).toBe(false);
    });

    it('penaliza confirmado que sai a menos de cancel_deadline_hours', () => {
      expect(isLeavePenalized(match, confirmed, hoursBefore(1))).toBe(true);
    });

    it('nunca penaliza quem está na waitlist', () => {
      const waitlist = makePlayer({
        status: MatchPlayerStatus.WAITLIST,
        position: 1,
      });
      expect(isLeavePenalized(match, waitlist, hoursBefore(1))).toBe(false);
    });
  });

  describe('canRateMatch', () => {
    const after = new Date(scheduled.getTime() + HOUR);
    const closed = { ...match, status: MatchStatus.CLOSED };

    it('permite a confirmados depois da partida', () => {
      expect(canRateMatch(closed, makePlayer(), after)).toBe(true);
    });

    it('bloqueia antes da partida acontecer', () => {
      expect(canRateMatch(closed, makePlayer(), hoursBefore(1))).toBe(false);
    });

    it('bloqueia quem ficou na waitlist (não jogou)', () => {
      const waitlist = makePlayer({ status: MatchPlayerStatus.WAITLIST });
      expect(canRateMatch(closed, waitlist, after)).toBe(false);
    });

    it('bloqueia partidas canceladas ou sem inscrição', () => {
      const cancelled = { ...match, status: MatchStatus.CANCELLED };
      expect(canRateMatch(cancelled, makePlayer(), after)).toBe(false);
      expect(canRateMatch(closed, undefined, after)).toBe(false);
    });
  });

  describe('describeJoinResult', () => {
    it('informa a posição na fila para quem entrou na waitlist', () => {
      const result = describeJoinResult(
        makePlayer({ status: MatchPlayerStatus.WAITLIST, position: 3 }),
      );
      expect(result.title).toBe('Você está na lista de espera');
      expect(result.message).toContain('3');
    });

    it('confirma a vaga para quem entrou confirmado', () => {
      expect(describeJoinResult(makePlayer()).title).toBe(
        'Você entrou na partida!',
      );
    });
  });

  it('getActivePlayerInMatch ignora inscrições canceladas', () => {
    const players = [
      makePlayer({
        user: { id: 'u1', name: 'A', avatar_url: null },
        status: MatchPlayerStatus.CANCELLED,
      }),
    ];
    expect(getActivePlayerInMatch(players, 'u1')).toBeUndefined();
  });

  it('getWaitlistPlayers ordena pela posição na fila', () => {
    const players = [3, 1, 2].map((position) =>
      makePlayer({
        id: `mp-${position}`,
        status: MatchPlayerStatus.WAITLIST,
        position,
      }),
    );
    expect(getWaitlistPlayers(players).map((p) => p.position)).toEqual([
      1, 2, 3,
    ]);
  });

  it('isMatchPast compara com o horário atual', () => {
    expect(
      isMatchPast(makeMatch({ scheduled_at: '2000-01-01T00:00:00Z' })),
    ).toBe(true);
    expect(
      isMatchPast(makeMatch({ scheduled_at: '2999-01-01T00:00:00Z' })),
    ).toBe(false);
  });
});

describe('formatCost', () => {
  it('usa vírgula nos centavos e o prefixo R$', () => {
    expect(formatCost(15)).toBe('R$ 15,00');
    expect(formatCost(15.5)).toBe('R$ 15,50');
  });

  it('separa milhares com ponto', () => {
    expect(formatCost(1234.5)).toBe('R$ 1.234,50');
  });

  it('trata null e zero como gratuita', () => {
    expect(formatCost(null)).toBe('Gratuita');
    expect(formatCost(0)).toBe('Gratuita');
  });
});
