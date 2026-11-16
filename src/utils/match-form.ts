import { ICreateMatch } from '../types/match.types';
import { Modality, PlayerLevel } from '../constants/enums';
import { MODALITY_LABELS, MODALITY_MIN_PLAYERS } from '../constants/labels';

// Estado do formulário de criação de partida. Campos numéricos ficam como
// string (valor cru do TextInput) e são convertidos só na validação/payload.
export interface MatchFormValues {
  title: string;
  modality: Modality | null;
  locationName: string;
  locationAddress: string;
  locationUrl: string;
  latitude: string;
  longitude: string;
  scheduledAt: Date;
  confirmationDeadline: Date;
  minPlayers: string;
  maxPlayers: string;
  levelFilter: PlayerLevel | null;
  costPerPlayer: string;
  pixKey: string;
  whatsappUrl: string;
  cancelDeadlineHours: string;
}

// Mesmo limite do backend (CreateMatchDto: @Max(168) — uma semana)
const MAX_CANCEL_DEADLINE_HOURS = 168;
const WHATSAPP_PREFIX = 'https://chat.whatsapp.com/';

// Padrão: amanhã às 10h, com confirmação até as 8h do mesmo dia.
export function initialMatchForm(now: Date = new Date()): MatchFormValues {
  const at = (hours: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    d.setHours(hours, 0, 0, 0);
    return d;
  };

  return {
    title: '',
    modality: null,
    locationName: '',
    locationAddress: '',
    locationUrl: '',
    latitude: '',
    longitude: '',
    scheduledAt: at(10),
    confirmationDeadline: at(8),
    minPlayers: '',
    maxPlayers: '',
    levelFilter: null,
    costPerPlayer: '',
    pixKey: '',
    whatsappUrl: '',
    cancelDeadlineHours: '2',
  };
}

// Converte valor monetário digitado em pt-BR ("15,50", "1.234,5", "20").
// Retorna null para vazio e NaN para entrada inválida.
export function parseMoney(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const normalized = trimmed.includes(',')
    ? trimmed.replace(/\./g, '').replace(',', '.')
    : trimmed;
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Number(normalized) : NaN;
}

const toInt = (value: string) =>
  /^\d+$/.test(value.trim()) ? parseInt(value, 10) : NaN;

// Retorna a primeira mensagem de erro, ou null se o formulário é válido.
// Espelha as validações do backend para dar feedback antes da request.
export function validateMatchForm(
  values: MatchFormValues,
  now: Date = new Date(),
): string | null {
  const { modality } = values;
  if (!modality) return 'Selecione a modalidade.';
  if (!values.locationName.trim()) return 'Informe o nome do local.';
  if (!values.locationAddress.trim()) return 'Informe o endereço.';
  if (!values.latitude || !values.longitude) {
    return 'Localização não obtida. Toque em "Usar minha localização".';
  }

  const base = MODALITY_MIN_PLAYERS[modality];
  const min = toInt(values.minPlayers);
  const max = toInt(values.maxPlayers);
  if (isNaN(min) || min < base) {
    return `O mínimo de jogadores para ${MODALITY_LABELS[modality]} é ${base}.`;
  }
  if (isNaN(max) || max < min) {
    return 'O máximo de jogadores deve ser maior ou igual ao mínimo.';
  }

  if (values.scheduledAt <= now) {
    return 'A data da partida deve ser no futuro.';
  }
  if (values.confirmationDeadline >= values.scheduledAt) {
    return 'O prazo de confirmação deve ser antes da partida.';
  }

  const cost = parseMoney(values.costPerPlayer);
  if (cost !== null && isNaN(cost)) {
    return 'Informe o custo em reais, ex.: 15 ou 15,50.';
  }

  const cancelHours = toInt(values.cancelDeadlineHours);
  if (
    values.cancelDeadlineHours.trim() &&
    (isNaN(cancelHours) || cancelHours > MAX_CANCEL_DEADLINE_HOURS)
  ) {
    return `O prazo para cancelar sem furo deve ser de 0 a ${MAX_CANCEL_DEADLINE_HOURS} horas.`;
  }

  const whatsapp = values.whatsappUrl.trim();
  if (whatsapp && !whatsapp.startsWith(WHATSAPP_PREFIX)) {
    return `O link do WhatsApp deve começar com ${WHATSAPP_PREFIX}`;
  }

  return null;
}

// Monta o payload do POST /matches. Assume formulário já validado.
// Campos opcionais vazios ficam undefined e são omitidos pelo JSON.stringify
// (o backend aplica os padrões).
export function buildCreateMatchPayload(values: MatchFormValues): ICreateMatch {
  const cost = parseMoney(values.costPerPlayer);
  const isPaid = cost !== null && cost > 0;
  const optional = (value: string) => value.trim() || undefined;
  const cancelHours = toInt(values.cancelDeadlineHours);

  return {
    modality: values.modality!,
    title: optional(values.title),
    location_name: values.locationName.trim(),
    location_address: values.locationAddress.trim(),
    location_url: optional(values.locationUrl),
    latitude: parseFloat(values.latitude),
    longitude: parseFloat(values.longitude),
    scheduled_at: values.scheduledAt.toISOString(),
    confirmation_deadline: values.confirmationDeadline.toISOString(),
    min_players: toInt(values.minPlayers),
    max_players: toInt(values.maxPlayers),
    level_filter: values.levelFilter ?? undefined,
    // Pix só faz sentido em partida paga
    cost_per_player: isPaid ? cost : undefined,
    pix_key: isPaid ? optional(values.pixKey) : undefined,
    whatsapp_group_url: optional(values.whatsappUrl),
    cancel_deadline_hours: isNaN(cancelHours) ? undefined : cancelHours,
  };
}
