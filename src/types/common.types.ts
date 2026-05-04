// Tipos compartilhados entre múltiplos domínios.

// Resumo público de um jogador — usado em Match, MatchPlayer, Rating.
export interface IPlayerSummary {
  id: string;
  name: string;
  avatar_url: string | null;
}

// Envelope de resposta paginada do backend.
// Usado em listagens que retornam data[] + meta.
export interface IPaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
