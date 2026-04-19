// Enums espelhados do backend. Manter sincronizado manualmente com
// src/common/types/enums/ no repo backend.

export enum MatchStatus {
  OPEN = 'OPEN',
  CONFIRMED = 'CONFIRMED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum Modality {
  V2 = 'V2', // Display: "2x2"
  V3 = 'V3', // Display: "3x3"
  V4 = 'V4', // Display: "4x4"
  V6 = 'V6', // Display: "6x6"
}

export enum PlayerLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export enum MatchPlayerStatus {
  CONFIRMED = 'CONFIRMED',
  WAITLIST = 'WAITLIST',
  CANCELLED = 'CANCELLED',
  REMOVED = 'REMOVED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
}

export enum SkillVote {
  BELOW = 'BELOW',
  BALANCED = 'BALANCED',
  ABOVE = 'ABOVE',
}

export enum ConductVote {
  UP = 'UP',
  DOWN = 'DOWN',
}

export enum PlayerPosition {
  SETTER = 'setter',
  OPPOSITE = 'opposite',
  OUTSIDE_HITTER = 'outside_hitter',
  MIDDLE_BLOCKER = 'middle_blocker',
  LIBERO = 'libero',
}
