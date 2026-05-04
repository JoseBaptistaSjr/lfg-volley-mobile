// Alerta geoespacial do sistema "Me Avise" (AlertResponseDto).
export interface IAlert {
  id: string;
  latitude: number;
  longitude: number;
  radius_km: number;
  active: boolean;
  created_at: string;
}

// Payload para criar um alerta.
// radius_km é opcional — backend usa 10 como default.
export interface ICreateAlert {
  latitude: number;
  longitude: number;
  radius_km?: number;
}

// Payload para atualizar um alerta.
// active: false desativa sem endpoint separado de deactivate.
export interface IUpdateAlert {
  latitude?: number;
  longitude?: number;
  radius_km?: number;
  active?: boolean;
}
