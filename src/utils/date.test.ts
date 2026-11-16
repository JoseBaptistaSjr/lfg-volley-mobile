import { formatMatchDate } from './date';

describe('formatMatchDate', () => {
  it('formata no padrão "Dia, DD Mês · HH:MM" no fuso local', () => {
    // 13:00 UTC = 10:00 em São Paulo (fuso fixado no jest.global-setup)
    expect(formatMatchDate('2025-12-20T13:00:00Z')).toBe('Sáb, 20 Dez · 10:00');
  });

  it('não deixa pontos das abreviações nem o "de"', () => {
    const result = formatMatchDate('2026-11-01T22:30:00Z');
    expect(result).toBe('Dom, 1 Nov · 19:30');
    expect(result).not.toMatch(/\.|de /);
  });
});
