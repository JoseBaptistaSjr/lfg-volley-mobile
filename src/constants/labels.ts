// Mapeamentos de enums do domínio para exibição em PT-BR.
// Usar em qualquer componente que precise exibir valores formatados.

export const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: 'Iniciante',
  INTERMEDIATE: 'Intermediário',
  ADVANCED: 'Avançado',
};

export const POSITION_LABELS: Record<string, string> = {
  setter: 'Levantador',
  opposite: 'Oposto',
  outside_hitter: 'Ponteiro',
  middle_blocker: 'Central',
  libero: 'Líbero',
};

// Mapeamento de modalidade para exibição
export const MODALITY_LABELS: Record<string, string> = {
  V2: '2x2',
  V3: '3x3',
  V4: '4x4',
  V6: '6x6',
};

// Mapeamento de status da partida para exibição
export const MATCH_STATUS_LABELS: Record<string, string> = {
  OPEN: 'Aberta',
  CONFIRMED: 'Confirmada',
  CLOSED: 'Encerrada',
  CANCELLED: 'Cancelada',
};

// Número mínimo de jogadores por modalidade (total, ambos os times).
// Espelha MODALITY_MIN_PLAYERS do backend (matches.service.ts).
export const MODALITY_MIN_PLAYERS: Record<string, number> = {
  V2: 4,
  V3: 6,
  V4: 8,
  V6: 12,
};
