const mockCheckRateLimit = jest.fn(
  (..._args: unknown[]): { allowed: boolean; retryAfterSeconds?: number } => ({ allowed: true })
)
const mockCreateBooking = jest.fn()
const mockHeaders = jest.fn().mockResolvedValue(new Map())

jest.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}))

jest.mock('@/lib/security/rateLimit', () => ({
  checkRateLimit: (...args: unknown[]) => mockCheckRateLimit(...args),
}))

jest.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({}),
}))

jest.mock('@/lib/booking/service', () => ({
  createBooking: (...args: unknown[]) => mockCreateBooking(...args),
  cancelBookingByToken: jest.fn(),
  rescheduleBookingByToken: jest.fn(),
}))

/**
 * I-B28 — createBookingsAction cria N agendamentos num só envio (carrinho do
 * wizard). Turnstile e rate-limit são checados UMA vez para o lote inteiro —
 * não por item — porque o token do Turnstile é de uso único e chamar
 * createBookingAction N vezes esbarraria nele e no próprio rate-limit.
 */
import { createBookingsAction } from '@/app/actions/bookings'

const appt1 = {
  service_id: '550e8400-e29b-41d4-a716-446655440000',
  starts_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  location: 'clinic' as const,
}
const appt2 = {
  service_id: '660e8400-e29b-41d4-a716-446655440000',
  starts_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
  location: 'clinic' as const,
}

const baseParams = {
  appointments: [appt1, appt2],
  customer_name: 'Ana Silva',
  customer_phone: '(11) 98765-4321',
  customer_email: 'ana@example.com',
}

describe('createBookingsAction', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    mockCheckRateLimit.mockReturnValue({ allowed: true })
    mockHeaders.mockResolvedValue(new Map([['x-forwarded-for', '1.2.3.4']]))
    process.env = { ...originalEnv, NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co' }
    mockCreateBooking.mockImplementation(async (_client, params) =>
      ({ success: true, token: `tok-${params.starts_at}`, booking: { service_name: 'Serviço' } })
    )
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('creates one booking per appointment in the batch', async () => {
    const result = await createBookingsAction(baseParams)

    expect(mockCreateBooking).toHaveBeenCalledTimes(2)
    expect(result.success).toBe(true)
    expect(result.results).toHaveLength(2)
    expect(result.errors).toHaveLength(0)
  })

  it('checks the rate limit exactly once for the whole batch, not once per appointment', async () => {
    await createBookingsAction(baseParams)

    // 3 identifiers (ip, phone, email) checked once each — not multiplied by the 2 appointments
    expect(mockCheckRateLimit).toHaveBeenCalledTimes(3)
  })

  it('blocks the whole batch without creating anything when rate-limited', async () => {
    mockCheckRateLimit.mockReturnValue({ allowed: false, retryAfterSeconds: 300 })

    const result = await createBookingsAction(baseParams)

    expect(result.success).toBe(false)
    expect(mockCreateBooking).not.toHaveBeenCalled()
  })

  it('returns partial success when one appointment fails (e.g. slot taken) but another succeeds', async () => {
    mockCreateBooking
      .mockResolvedValueOnce({ success: true, token: 'tok-1', booking: { service_name: 'Serviço' } })
      .mockResolvedValueOnce({ success: false, error: 'Este horário acabou de ser reservado. Escolha outro.' })

    const result = await createBookingsAction(baseParams)

    expect(result.success).toBe(true)
    expect(result.results).toHaveLength(1)
    expect(result.errors).toHaveLength(1)
  })

  it('rejects an empty batch without touching rate limit or booking creation', async () => {
    const result = await createBookingsAction({ ...baseParams, appointments: [] })

    expect(result.success).toBe(false)
    expect(mockCreateBooking).not.toHaveBeenCalled()
  })

  it('rejects a batch larger than the 5-appointment cap', async () => {
    const tooMany = Array.from({ length: 6 }, (_, i) => ({
      ...appt1,
      starts_at: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toISOString(),
    }))

    const result = await createBookingsAction({ ...baseParams, appointments: tooMany })

    expect(result.success).toBe(false)
    expect(mockCreateBooking).not.toHaveBeenCalled()
  })

  it('includes service_id in each result so the client can build the WhatsApp message', async () => {
    const result = await createBookingsAction(baseParams)
    expect(result.results[0].service_id).toBe(appt1.service_id)
    expect(result.results[1].service_id).toBe(appt2.service_id)
  })
})
