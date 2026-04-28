// Tipo completo do usuário autenticado.
// Espelha o UserResponseDto do backend.
export interface IUser {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  city: string | null;
  self_level: string | null;
  positions: string[] | null;
  no_show_count: number;
  created_at: string;
}

// Campos atualizáveis via PATCH /users/me.
// Todos opcionais — o usuário pode atualizar apenas o que desejar.
export interface IUpdateProfile {
  name?: string;
  city?: string;
  self_level?: string;
  positions?: string[];
}
