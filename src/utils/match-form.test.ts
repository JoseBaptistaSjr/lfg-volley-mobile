import {
  buildCreateMatchPayload,
  initialMatchForm,
  MatchFormValues,
  parseMoney,
  validateMatchForm,
} from './match-form';
import { Modality, PlayerLevel } from '../constants/enums';

const NOW = new Date('2026-12-01T12:00:00Z');

// Formulário válido de 2x2 para amanhã
const validForm = (
  overrides: Partial<MatchFormValues> = {},
): MatchFormValues => ({
  ...initialMatchForm(NOW),
  modality: Modality.V2,
  locationName: 'Ibirapuera',
  locationAddress: 'Av. Pedro Álvares Cabral',
  latitude: '-23.58',
  longitude: '-46.65',
  minPlayers: '4',
  maxPlayers: '6',
  ...overrides,
});

describe('parseMoney', () => {
  it.each([
    ['15', 15],
    ['15,50', 15.5],
    ['15.50', 15.5],
    ['1.234,5', 1234.5],
    [' 20 ', 20],
  ])('converte "%s" em %d', (input, expected) => {
    expect(parseMoney(input)).toBe(expected);
  });

  it('retorna null para campo vazio (partida gratuita)', () => {
    expect(parseMoney('')).toBeNull();
  });

  it('retorna NaN para valor inválido', () => {
    expect(parseMoney('quinze')).toBeNaN();
    expect(parseMoney('15,555')).toBeNaN();
  });
});

describe('validateMatchForm', () => {
  it('aceita um formulário válido', () => {
    expect(validateMatchForm(validForm(), NOW)).toBeNull();
  });

  it.each<[string, Partial<MatchFormValues>, RegExp]>([
    ['sem modalidade', { modality: null }, /modalidade/],
    ['sem localização', { latitude: '' }, /Localização/],
    [
      'mínimo abaixo da modalidade',
      { minPlayers: '3' },
      /mínimo de jogadores para 2x2 é 4/,
    ],
    [
      'máximo menor que o mínimo',
      { minPlayers: '6', maxPlayers: '5' },
      /máximo/,
    ],
    [
      'data no passado',
      { scheduledAt: new Date('2026-11-30T10:00:00Z') },
      /futuro/,
    ],
    [
      'prazo depois da partida',
      { confirmationDeadline: new Date('2026-12-05T10:00:00Z') },
      /prazo de confirmação/,
    ],
    ['custo inválido', { costPerPlayer: 'R$ 10' }, /custo/],
    [
      'prazo de cancelamento acima de 168h',
      { cancelDeadlineHours: '200' },
      /168/,
    ],
    [
      'link de WhatsApp de outro domínio',
      { whatsappUrl: 'https://evil.com' },
      /WhatsApp/,
    ],
  ])('rejeita %s', (_label, overrides, message) => {
    expect(validateMatchForm(validForm(overrides), NOW)).toMatch(message);
  });
});

describe('buildCreateMatchPayload', () => {
  it('converte os campos e omite opcionais vazios', () => {
    const payload = buildCreateMatchPayload(validForm());

    expect(payload).toMatchObject({
      modality: 'V2',
      latitude: -23.58,
      min_players: 4,
      max_players: 6,
      cancel_deadline_hours: 2,
    });
    // JSON enviado ao backend não contém campos vazios
    const json = JSON.parse(JSON.stringify(payload)) as Record<string, unknown>;
    expect(json).not.toHaveProperty('title');
    expect(json).not.toHaveProperty('cost_per_player');
    expect(json).not.toHaveProperty('level_filter');
  });

  it('envia custo com vírgula corretamente e a chave Pix', () => {
    const payload = buildCreateMatchPayload(
      validForm({ costPerPlayer: '15,50', pixKey: ' pix@falta1.dev ' }),
    );

    expect(payload.cost_per_player).toBe(15.5);
    expect(payload.pix_key).toBe('pix@falta1.dev');
  });

  it('descarta a chave Pix em partida gratuita', () => {
    const payload = buildCreateMatchPayload(validForm({ pixKey: 'pix@x.dev' }));

    expect(payload.pix_key).toBeUndefined();
  });

  it('inclui filtro de nível e título quando preenchidos', () => {
    const payload = buildCreateMatchPayload(
      validForm({ levelFilter: PlayerLevel.ADVANCED, title: ' Racha ' }),
    );

    expect(payload).toMatchObject({ level_filter: 'ADVANCED', title: 'Racha' });
  });
});
