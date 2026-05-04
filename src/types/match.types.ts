import { IPlayerSummary } from './common.types';
import {
  MatchStatus,
  Modality,
  PlayerLevel,
  MatchPlayerStatus,
  PaymentStatus,
} from '../constants/enums';

// Partida completa retornada pelo backend (MatchResponseDto).
export interface IMatch {
  id: string;
  organizer: IPlayerSummary;
  title: string | null;
  modality: Modality;
  location_name: string;
  location_address: string;
  location_url: string | null;
  latitude: number;
  longitude: number;
  scheduled_at: string;
  min_players: number;
  max_players: number;
  level_filter: PlayerLevel | null;
  cost_per_player: number | null;
  // Visíveis apenas para jogadores CONFIRMED e para o organizador
  pix_key: string | null;
  whatsapp_group_url: string | null;
  confirmation_deadline: string;
  cancel_deadline_hours: number;
  status: MatchStatus;
  confirmed_count: number;
  created_at: string;
}

// Jogador em uma partida (MatchPlayerResponseDto).
export interface IMatchPlayer {
  id: string;
  user: IPlayerSummary;
  status: MatchPlayerStatus;
  payment_status: PaymentStatus;
  // null para CONFIRMED, número sequencial para WAITLIST
  position: number | null;
  created_at: string;
}

// Payload para criar uma partida (espelha CreateMatchDto).
export interface ICreateMatch {
  modality: Modality;
  location_name: string;
  location_address: string;
  location_url?: string;
  latitude: number;
  longitude: number;
  scheduled_at: string;
  min_players: number;
  max_players: number;
  level_filter?: PlayerLevel;
  cost_per_player?: number;
  pix_key?: string;
  whatsapp_group_url?: string;
  confirmation_deadline: string;
  cancel_deadline_hours?: number;
  title?: string;
}

// Payload para atualizar uma partida.
// modality é omitido: backend não permite alteração após criação.
export type IUpdateMatch = Omit<Partial<ICreateMatch>, 'modality'>;
