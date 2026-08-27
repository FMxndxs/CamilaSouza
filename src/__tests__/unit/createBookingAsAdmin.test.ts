/**
 * K-B3 — Camila cria um agendamento manual pela agenda (cliente fixo, encaixe
 * avulso), sem passar pelo Turnstile/rate-limit/hold do fluxo público.
 * `createBookingAsAdmin` reaproveita `createBooking` (mesmo mapeamento de
 * conflito de horário 23P01 e mesmo espelho no Google Calendar) e só marca o
 * booking como `confirmed` direto, sem hold de 30min.
 *
 * K-B3.B1 — `createBooking`'s `BookingResult.booking` NUNCA inclui
 * `gcal_event_id` (não é um campo do tipo `Booking`, ver types/booking.ts);
 * ele só existe na linha do banco, gravado por um update separado dentro de
 * `createBooking`. Um mock anterior injetava esse campo direto no booking
 * retornado, mascarando o bug: na prática `updateCalendarEvent` nunca era
 * chamado e o evento ficava "tentative" pra sempre. O fix busca
 * `gcal_event_id` no próprio update de confirmação (`.select().single()`).
 */

const mockRequireAdminClient = jest.fn()
const mockCreateBooking = jest.fn()
const mockUpdateCalendarEvent = jest.fn()

jest.mock('@/lib/auth/requireAdmin', () => ({
  requireAdminClient: (...args: unknown[]) => mockRequireAdminClient(...args),
}))

jest.mock('@/lib/booking/service', () => ({
  createBooking: (...args: unknown[]) => mockCreateBooking(...args),
}))

jest.mock('@/lib/calendar/google', () => ({
  deleteCalendarEvent: jest.fn(),
  updateCalendarEvent: (...args: unknown[]) => mockUpdateCalendarEvent(...args),
}))

import { createBookingAsAdmin } from '@/lib/admin/actions'

const baseParams = {
  service_id: 'svc-1',
  starts_at: '2026-09-01T09:00:00-03:00',
  customer_name: 'Cliente 1',
  customer_phone: '(12) 99999-0000',
  location: 'clinic' as const,
}

function makeSupabaseMock(
  updateResult: { data: unknown; error: { message: string } | null } = { data: { gcal_event_id: null }, error: null }
) {
  const single = jest.fn().mockResolvedValue(updateResult)
  const select = jest.fn().mockReturnValue({ single })
  const eq = jest.fn().mockReturnValue({ select })
  const update = jest.fn().mockReturnValue({ eq })
  return { from: jest.fn().mockReturnValue({ update }), _update: update, _select: select }
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('createBookingAsAdmin', () => {
  it('devolve o erro tratado de conflito de horário, sem crash', async () => {
    mockRequireAdminClient.mockResolvedValue(makeSupabaseMock())
    mockCreateBooking.mockResolvedValue({
      success: false,
      error: 'Este horário acabou de ser reservado. Escolha outro.',
    })

    const result = await createBookingAsAdmin(baseParams)

    expect(result).toEqual({
      success: false,
      error: 'Este horário acabou de ser reservado. Escolha outro.',
    })
  })

  it('confirma o booking direto e mantém sucesso mesmo se o Google Calendar falhar', async () => {
    const supabase = makeSupabaseMock({ data: { gcal_event_id: 'gcal-1' }, error: null })
    mockRequireAdminClient.mockResolvedValue(supabase)
    // Formato real de BookingResult.booking (types/booking.ts) — sem gcal_event_id.
    mockCreateBooking.mockResolvedValue({
      success: true,
      token: 'tok-1',
      calendarMirrored: true,
      booking: { id: 'b-1', status: 'pending_confirmation', service_name: 'Drenagem', ends_at: '2026-09-01T10:00:00-03:00' },
    })
    mockUpdateCalendarEvent.mockRejectedValue(new Error('Calendar down'))

    const result = await createBookingAsAdmin(baseParams)

    expect(supabase._update).toHaveBeenCalledWith({ status: 'confirmed', hold_expires_at: null })
    expect(result.success).toBe(true)
    expect(result.booking?.status).toBe('confirmed')
  })

  it('busca o gcal_event_id no update de confirmação e usa o nome do serviço no título', async () => {
    const supabase = makeSupabaseMock({ data: { gcal_event_id: 'gcal-42' }, error: null })
    mockRequireAdminClient.mockResolvedValue(supabase)
    mockCreateBooking.mockResolvedValue({
      success: true,
      token: 'tok-1',
      calendarMirrored: true,
      booking: { id: 'b-1', status: 'pending_confirmation', service_name: 'Drenagem', ends_at: '2026-09-01T10:00:00-03:00' },
    })
    mockUpdateCalendarEvent.mockResolvedValue(undefined)

    await createBookingAsAdmin(baseParams)

    expect(supabase._select).toHaveBeenCalledWith('gcal_event_id')
    expect(mockUpdateCalendarEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        eventId: 'gcal-42',
        title: 'Cliente 1 — Drenagem',
        status: 'confirmed',
      })
    )
  })

  it('devolve erro tratado (não crash) se requireAdminClient lançar', async () => {
    mockRequireAdminClient.mockRejectedValue(new Error('boom'))

    const result = await createBookingAsAdmin(baseParams)

    expect(result).toEqual({ success: false, error: 'boom' })
  })
})
