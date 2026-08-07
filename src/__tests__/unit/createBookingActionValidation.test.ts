const mockCheckRateLimit = jest.fn(
  (..._args: unknown[]): { allowed: boolean; retryAfterSeconds?: number } => ({ allowed: true })
)
const mockCreateBooking = jest.fn().mockResolvedValue({ success: true, token: 'tok-1' })
const mockHeaders = jest.fn().mockResolvedValue(new Map())

jest.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}))

jest.mock('@/lib/security/rateLimit', () => ({
  checkRateLimit: (...args: unknown[]) => mockCheckRateLimit(...args),
}))

jest.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({}),
}))

jest.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({}),
}))

jest.mock('@/lib/booking/service', () => ({
  createBooking: (...args: unknown[]) => mockCreateBooking(...args),
  cancelBookingByToken: jest.fn(),
  rescheduleBookingByToken: jest.fn(),
}))

jest.mock('@/lib/calendar/google', () => ({
  getGoogleBusyIntervals: jest.fn().mockResolvedValue([]),
}))

import { createBookingAction } from '@/app/actions/bookings'

const baseParams = {
  service_id: '550e8400-e29b-41d4-a716-446655440000',
  starts_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  customer_name: 'Ana Silva',
  customer_phone: '(11) 98765-4321',
  customer_email: 'ana@example.com',
  location: 'clinic' as const,
}

describe('createBookingAction rejects invalid input with the friendly Zod message', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    mockCheckRateLimit.mockReturnValue({ allowed: true })
    mockHeaders.mockResolvedValue(new Map([['x-forwarded-for', '1.2.3.4']]))
    process.env = { ...originalEnv, NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co' }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('returns the friendly validation message (not the generic error) for a bad email', async () => {
    const result = await createBookingAction({ ...baseParams, customer_email: 'not-an-email' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Dados inválidos. Por favor, verifique o formulário.')
    expect(mockCreateBooking).not.toHaveBeenCalled()
  })

  it('returns the friendly validation message for an oversized name', async () => {
    const result = await createBookingAction({ ...baseParams, customer_name: 'a'.repeat(101) })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Dados inválidos. Por favor, verifique o formulário.')
  })

  it('still creates the booking for valid input', async () => {
    const result = await createBookingAction(baseParams)
    expect(result.success).toBe(true)
    expect(mockCreateBooking).toHaveBeenCalled()
  })
})
