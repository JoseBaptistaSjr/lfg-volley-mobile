import { IMatch, IMatchPlayer } from '../types/match.types';
import { IUser } from '../types/user.types';
import {
  MatchPlayerStatus,
  MatchStatus,
  Modality,
  PaymentStatus,
  PlayerLevel,
  PlayerPosition,
} from '../constants/enums';

// Fábricas de dados para testes — valores realistas com overrides pontuais.
export function makeMatch(overrides: Partial<IMatch> = {}): IMatch {
  return {
    id: 'match-1',
    organizer: { id: 'organizer-1', name: 'Ana', avatar_url: null },
    title: 'Vôlei de quinta',
    modality: Modality.V2,
    location_name: 'Ibirapuera',
    location_address: 'Av. Pedro Álvares Cabral',
    location_url: null,
    latitude: -23.58,
    longitude: -46.65,
    scheduled_at: '2026-12-20T13:00:00Z',
    min_players: 4,
    max_players: 6,
    level_filter: null,
    cost_per_player: null,
    pix_key: null,
    whatsapp_group_url: null,
    confirmation_deadline: '2026-12-19T13:00:00Z',
    cancel_deadline_hours: 2,
    status: MatchStatus.OPEN,
    confirmed_count: 2,
    created_at: '2026-12-01T10:00:00Z',
    ...overrides,
  };
}

export function makePlayer(
  overrides: Partial<IMatchPlayer> = {},
): IMatchPlayer {
  return {
    id: 'mp-1',
    user: { id: 'user-1', name: 'Bruno', avatar_url: null },
    status: MatchPlayerStatus.CONFIRMED,
    payment_status: PaymentStatus.PENDING,
    position: null,
    created_at: '2026-12-02T10:00:00Z',
    ...overrides,
  };
}

export function makeUser(overrides: Partial<IUser> = {}): IUser {
  return {
    id: 'user-1',
    email: 'bruno@falta1.dev',
    name: 'Bruno',
    avatar_url: null,
    city: 'São Paulo',
    self_level: PlayerLevel.INTERMEDIATE,
    positions: [PlayerPosition.SETTER],
    no_show_count: 0,
    created_at: '2026-12-01T10:00:00Z',
    ...overrides,
  };
}
