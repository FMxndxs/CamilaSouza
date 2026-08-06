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
  customer_email: 'Ana@Example.com',
  location: 'clinic' as const,
}

describe('createBookingAction rate limiting', () => {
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

  it('checks the rate limit by normalized phone in addition to IP', async () => {
    await createBookingAction(baseParams)
    const identifiers = mockCheckRateLimit.mock.calls.map((call) => call[0])
    expect(identifiers).toContain('phone:11987654321')
  })

  it('checks the rate limit by normalized (lowercased) email when provided', async () => {
    await createBookingAction(baseParams)
    const identifiers = mockCheckRateLimit.mock.calls.map((call) => call[0])
    expect(identifiers).toContain('email:ana@example.com')
  })

  it('blocks the booking when the phone identifier is rate-limited, without creating it', async () => {
    mockCheckRateLimit.mockImplementation((...args: unknown[]) => {
      const identifier = args[0] as string
      return {
        allowed: !identifier.startsWith('phone:'),
        retryAfterSeconds: identifier.startsWith('phone:') ? 300 : undefined,
      }
    })
    const result = await createBookingAction(baseParams)
    expect(result.success).toBe(false)
    expect(mockCreateBooking).not.toHaveBeenCalled()
  })
})
