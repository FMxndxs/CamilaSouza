// K-B6 — sugestão de datas semanais para preencher a lista editável de uma
// série recorrente. É só um atalho de UI: o servidor (createRecurringBookings)
// não sabe mais que "série" costuma ser semanal, então essa lógica não mora lá.
//
// Aritmética em UTC puro sobre a data (sem tocar hora local) — evita qualquer
// deslocamento por fuso do processo Node; quem monta o horário de parede é
// quem consome o resultado.
export interface WeeklySuggestion {
  date: string // YYYY-MM-DD
  time: string // HH:MM
}

export function suggestWeeklySessions(
  weekday: number,
  time: string,
  startDate: string,
  count: number
): WeeklySuggestion[] {
  const start = new Date(`${startDate}T00:00:00Z`)
  const daysUntilWeekday = (weekday - start.getUTCDay() + 7) % 7
  const first = new Date(start.getTime() + daysUntilWeekday * 86400000)

  return Array.from({ length: count }, (_, i) => ({
    date: new Date(first.getTime() + i * 7 * 86400000).toISOString().slice(0, 10),
    time,
  }))
}
