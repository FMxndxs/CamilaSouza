// K-B5 — helpers puros sobre a lista de bookings já carregada no admin. Sem
// coluna extra: progresso e "sessões restantes" são derivados de
// `recurrence_group_id` + `starts_at` (ver glossário: Série recorrente).

export interface RecurringBooking {
  id: string
  recurrence_group_id?: string | null
  starts_at: string
  status: string
}

export function seriesProgressLabel(bookings: RecurringBooking[], booking: RecurringBooking): string | null {
  if (!booking.recurrence_group_id) return null

  const series = bookings
    .filter((b) => b.recurrence_group_id === booking.recurrence_group_id)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))

  const index = series.findIndex((b) => b.id === booking.id)
  if (index === -1) return null

  return `sessão ${index + 1}/${series.length}`
}

export function futureSessionIdsInSeries(
  bookings: RecurringBooking[],
  recurrenceGroupId: string,
  now: Date = new Date()
): string[] {
  return bookings
    .filter(
      (b) =>
        b.recurrence_group_id === recurrenceGroupId &&
        b.status !== 'cancelled' &&
        new Date(b.starts_at) > now
    )
    .map((b) => b.id)
}
