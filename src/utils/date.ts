// Utilitários de formatação de datas para exibição no app.

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

// Remove o ponto das abreviações ("sáb." → "sáb") e capitaliza ("Sáb")
const tidy = (value: string) =>
  value.replace(/\.$/, '').replace(/^./, (c) => c.toUpperCase());

// Formata data ISO para exibição amigável no fuso do aparelho.
// Ex: "2025-12-20T13:00:00Z" (em São Paulo) → "Sáb, 20 Dez · 10:00"
// Montado via formatToParts: o texto bruto do Intl ("sáb., 20 de dez.")
// varia entre engines (Hermes/V8) e não é estável para manipular com regex.
export function formatMatchDate(isoString: string): string {
  const date = new Date(isoString);
  const time = timeFormatter.format(date);

  // Fallback defensivo para engines sem formatToParts
  if (typeof dateFormatter.formatToParts !== 'function') {
    return `${tidy(dateFormatter.format(date))} · ${time}`;
  }

  const parts = dateFormatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const datePart = `${tidy(get('weekday'))}, ${get('day')} ${tidy(get('month'))}`;
  return `${datePart} · ${time}`;
}
