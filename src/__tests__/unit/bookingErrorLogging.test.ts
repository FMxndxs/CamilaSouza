jest.mock('@/lib/calendar/google', () => ({
  createCalendarEvent: jest.fn().mockRejectedValue(new Error('calendar down')),
  updateCalendarEvent: jest.fn(),
  deleteCalendarEvent: jest.fn(),
}))

import { createBooking } from '@/lib/booking/service'

/**
 * Um erro do Postgres (ex.: violação de constraint) pode trazer, em
 * `details`/`hint`, os valores da linha que falhou — nome/telefone/e-mail do
 * cliente. Logar o objeto de erro cru (`console.error('...', bookingError)`)
 * arrisca colocar PII em logs de produção (Vercel). O fix loga só
 * `message`/`code`.
 */
describe('createBooking never logs the raw error object (only message/code)', () => {
  const params = {
    service_id: '550e8400-e29b-41d4-a716-446655440000',
    starts_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    customer_name: 'Ana Silva',
    customer_phone: '11987654321',
    customer_email: 'ana@example.com',
    notes: '',
    location: 'clinic' as const,
  }

  it('logs only a string, not the raw Postgres error object with row details', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})

    const pgError = {
      code: '23505',
      message: 'duplicate key value',
      details: `Key (customer_phone)=(${params.customer_phone}) already exists.`,
    }

    const client = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({ single: jest.fn().mockResolvedValue({ data: { duration_min: 60, name: 'Facial' }, error: null }) }),
        }),
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({ lte: jest.fn().mockResolvedValue({ error: null }) }),
        }),
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({ single: jest.fn().mockResolvedValue({ data: null, error: pgError }) }),
        }),
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any

    await createBooking(client, params)

    for (const call of consoleError.mock.calls) {
      for (const arg of call) {
        if (typeof arg === 'object' && arg !== null) {
          expect(JSON.stringify(arg)).not.toContain(params.customer_phone)
        }
      }
    }

    consoleError.mockRestore()
  })
})
