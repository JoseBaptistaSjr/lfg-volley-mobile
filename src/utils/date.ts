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

// Formata data ISO para exibição amigável.
// Ex: "2025-12-20T10:00:00Z" → "Qui, 20 Dez · 10:00"
export function formatMatchDate(isoString: string): string {
  const date = new Date(isoString);
  const datePart = dateFormatter.format(date);
  const timePart = timeFormatter.format(date);

  // Capitalizar primeira letra e remover ponto do dia da semana abreviado
  const formattedDate = datePart
    .replace(/^\w/, (c) => c.toUpperCase())
    .replace(/\.$/, '');

  return `${formattedDate} · ${timePart}`;
}
