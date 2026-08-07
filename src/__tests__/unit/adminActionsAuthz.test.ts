const mockRequireAdminClient = jest.fn()

jest.mock('@/lib/auth/requireAdmin', () => ({
  requireAdminClient: () => mockRequireAdminClient(),
}))

import { getBookings, createService, updateBookingStatus } from '@/lib/admin/actions'

describe('admin actions require an admin session', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('getBookings returns an error and touches no data when the caller is not admin', async () => {
    mockRequireAdminClient.mockResolvedValue(null)
    const result = await getBookings()
    expect(result.data).toEqual([])
    expect(result.error).toBeTruthy()
  })

  it('createService returns an error when the caller is not admin', async () => {
    mockRequireAdminClient.mockResolvedValue(null)
    const result = await createService({ name: 'x' })
    expect(result.data).toBeNull()
    expect(result.error).toBeTruthy()
  })

  it('updateBookingStatus returns an error when the caller is not admin', async () => {
    mockRequireAdminClient.mockResolvedValue(null)
    const result = await updateBookingStatus('id-1', 'confirmed')
    expect(result.data).toBeNull()
    expect(result.error).toBeTruthy()
  })

  it('getBookings queries the database when requireAdminClient grants a client', async () => {
    const query = { eq: jest.fn() }
    const supabase = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue(Promise.resolve({ data: [{ id: '1' }], error: null })),
        }),
      }),
    }
    mockRequireAdminClient.mockResolvedValue(supabase)
    const result = await getBookings()
    expect(supabase.from).toHaveBeenCalledWith('bookings')
    expect(result.data).toEqual([{ id: '1' }])
    expect(query.eq).not.toHaveBeenCalled()
  })
})
