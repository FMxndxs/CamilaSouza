/**
 * K-B3 — Camila cria um agendamento manual pela agenda (cliente fixo, encaixe
 * avulso), sem passar pelo Turnstile/rate-limit/hold do fluxo público.
 * `createBookingAsAdmin` reaproveita `createBooking` (mesmo mapeamento de
 * conflito de horário 23P01 e mesmo espelho no Google Calendar) e só marca o
 * booking como `confirmed` direto, sem hold de 30min.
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

function makeSupabaseMock(updateError: { message: string } | null = null) {
  const eq = jest.fn().mockResolvedValue({ error: updateError })
  const update = jest.fn().mockReturnValue({ eq })
  return { from: jest.fn().mockReturnValue({ update }), _update: update, _eq: eq }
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
    const supabase = makeSupabaseMock()
    mockRequireAdminClient.mockResolvedValue(supabase)
    mockCreateBooking.mockResolvedValue({
      success: true,
      token: 'tok-1',
      calendarMirrored: true,
      booking: { id: 'b-1', status: 'pending_confirmation', gcal_event_id: 'gcal-1' },
    })
    mockUpdateCalendarEvent.mockRejectedValue(new Error('Calendar down'))

    const result = await createBookingAsAdmin(baseParams)

    expect(supabase._update).toHaveBeenCalledWith({ status: 'confirmed', hold_expires_at: null })
    expect(result.success).toBe(true)
    expect(result.booking?.status).toBe('confirmed')
  })
})
