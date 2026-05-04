import { PlayerLevel, PlayerPosition } from '../constants/enums';

// Tipo completo do usuário autenticado (UserResponseDto).
// self_level e positions são tipados com enums — não strings genéricas.
export interface IUser {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  city: string | null;
  self_level: PlayerLevel | null;
  positions: PlayerPosition[] | null;
  no_show_count: number;
  created_at: string;
}

// Campos atualizáveis via PATCH /users/me.
// Todos opcionais — atualiza apenas o que for enviado.
export interface IUpdateProfile {
  name?: string;
  city?: string;
  self_level?: PlayerLevel;
  positions?: PlayerPosition[];
}
