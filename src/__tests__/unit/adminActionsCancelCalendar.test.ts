const mockRequireAdminClient = jest.fn()
const mockDeleteCalendarEvent = jest.fn()

jest.mock('@/lib/auth/requireAdmin', () => ({
  requireAdminClient: () => mockRequireAdminClient(),
}))

jest.mock('@/lib/calendar/google', () => ({
  deleteCalendarEvent: (...args: unknown[]) => mockDeleteCalendarEvent(...args),
}))

import { updateBookingStatus } from '@/lib/admin/actions'

function buildSupabaseMock(bookingRow: { id: string; gcal_event_id: string | null }) {
  const single = jest.fn().mockResolvedValue({ data: bookingRow, error: null })
  const selectAfterEq = jest.fn().mockReturnValue({ single })
  const eq = jest.fn().mockReturnValue({ select: selectAfterEq, single })
  const update = jest.fn().mockReturnValue({ eq })
  const select = jest.fn().mockReturnValue({ eq })
  const from = jest.fn().mockReturnValue({ update, select })
  return { from, update, eq, select }
}

describe('updateBookingStatus removes the mirrored Google Calendar event on cancellation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('deletes the Google Calendar event when cancelling a booking that has one', async () => {
    const supabase = buildSupabaseMock({ id: 'b-1', gcal_event_id: 'evt-123' })
    mockRequireAdminClient.mockResolvedValue(supabase)

    await updateBookingStatus('b-1', 'cancelled')

    expect(mockDeleteCalendarEvent).toHaveBeenCalledWith('evt-123')
  })

  it('does not call deleteCalendarEvent when the booking has no gcal_event_id', async () => {
    const supabase = buildSupabaseMock({ id: 'b-2', gcal_event_id: null })
    mockRequireAdminClient.mockResolvedValue(supabase)

    await updateBookingStatus('b-2', 'cancelled')

    expect(mockDeleteCalendarEvent).not.toHaveBeenCalled()
  })

  it('does not call deleteCalendarEvent when the new status is not cancelled', async () => {
    const supabase = buildSupabaseMock({ id: 'b-3', gcal_event_id: 'evt-999' })
    mockRequireAdminClient.mockResolvedValue(supabase)

    await updateBookingStatus('b-3', 'confirmed')

    expect(mockDeleteCalendarEvent).not.toHaveBeenCalled()
  })
})
