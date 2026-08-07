const mockCheckRateLimit = jest.fn(
  (..._args: unknown[]): { allowed: boolean; retryAfterSeconds?: number } => ({ allowed: true })
)
const mockCreateBooking = jest.fn().mockResolvedValue({ success: true, token: 'tok-1' })
const mockCancelBookingByToken = jest.fn().mockResolvedValue({ success: true, message: 'ok' })
const mockRescheduleBookingByToken = jest.fn().mockResolvedValue({ success: true, booking: {} })
const mockHeaders = jest.fn().mockResolvedValue(new Map())

const anonClient = { marker: 'anon' }
const adminClient = { marker: 'admin' }

jest.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}))

jest.mock('@/lib/security/rateLimit', () => ({
  checkRateLimit: (...args: unknown[]) => mockCheckRateLimit(...args),
}))

jest.mock('@/lib/supabase/server', () => ({
  createClient: async () => anonClient,
}))

jest.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => adminClient,
}))

jest.mock('@/lib/booking/service', () => ({
  createBooking: (...args: unknown[]) => mockCreateBooking(...args),
  cancelBookingByToken: (...args: unknown[]) => mockCancelBookingByToken(...args),
  rescheduleBookingByToken: (...args: unknown[]) => mockRescheduleBookingByToken(...args),
}))

jest.mock('@/lib/calendar/google', () => ({
  getGoogleBusyIntervals: jest.fn().mockResolvedValue([]),
}))

import {
  createBookingAction,
  cancelBookingAction,
  rescheduleBookingAction,
  getAvailableSlotsAction,
} from '@/app/actions/bookings'

const baseParams = {
  service_id: '550e8400-e29b-41d4-a716-446655440000',
  starts_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  customer_name: 'Ana Silva',
  customer_phone: '(11) 98765-4321',
  customer_email: 'ana@example.com',
  location: 'clinic' as const,
}

const token = '550e8400-e29b-41d4-a716-446655440000'

describe('booking writes use the service-role client, not the anon client', () => {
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

  it('createBookingAction calls createBooking with the admin client', async () => {
    await createBookingAction(baseParams)
    expect(mockCreateBooking).toHaveBeenCalledWith(adminClient, expect.anything())
  })

  it('cancelBookingAction calls cancelBookingByToken with the admin client', async () => {
    await cancelBookingAction(token)
    expect(mockCancelBookingByToken).toHaveBeenCalledWith(adminClient, token)
  })

  it('rescheduleBookingAction calls rescheduleBookingByToken with the admin client', async () => {
    await rescheduleBookingAction(token, new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString())
    expect(mockRescheduleBookingByToken).toHaveBeenCalledWith(adminClient, token, expect.any(String))
  })

  it('getAvailableSlotsAction still uses the anon client (read-only RPC)', async () => {
    const client = anonClient as unknown as { rpc: (...args: unknown[]) => unknown }
    client.rpc = jest.fn().mockReturnValue(Promise.resolve({ data: [], error: null }))
    await getAvailableSlotsAction(baseParams.service_id, baseParams.starts_at, baseParams.starts_at)
    expect(client.rpc).toHaveBeenCalled()
  })
})
