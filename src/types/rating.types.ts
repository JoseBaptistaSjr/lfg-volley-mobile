import { IPlayerSummary } from './common.types';
import { SkillVote, ConductVote } from '../constants/enums';

// Avaliação pós-partida (RatingResponseDto).
export interface IRating {
  id: string;
  match_id: string;
  rater: IPlayerSummary;
  rated: IPlayerSummary;
  skill_vote: SkillVote;
  conduct_vote: ConductVote;
  created_at: string;
}

// Payload para criar uma avaliação (CreateRatingDto).
export interface ICreateRating {
  rated_id: string;
  skill_vote: SkillVote;
  conduct_vote: ConductVote;
}

// Estatísticas agregadas de um jogador (PlayerStatsResponseDto).
export interface IPlayerStats {
  total_matches: number;
  total_ratings_received: number;
  skill_votes: {
    below: number;
    balanced: number;
    above: number;
  };
  conduct_votes: {
    up: number;
    down: number;
  };
  has_cancellation_badge: boolean;
}
