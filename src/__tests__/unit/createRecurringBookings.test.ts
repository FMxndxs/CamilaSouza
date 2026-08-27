/**
 * K-B4/K-B6 — Cliente 1 faz várias sessões pra completar um pacote; Camila
 * cadastra todas de uma vez pela agenda. A partir de K-B6, o servidor não
 * assume mais um padrão semanal — cada sessão da lista traz sua própria
 * `starts_at`, e pode ser um dia/horário diferente das outras (ver
 * suggestWeeklySessions para o atalho de sugestão semanal usado na tela).
 * Reaproveita `createBookingAsAdmin` (K-B3) por sessão — sem duplicar a
 * lógica de conflito/confirmação/espelho.
 */

const mockRequireAdminClient = jest.fn()
const mockCreateBooking = jest.fn()

jest.mock('@/lib/auth/requireAdmin', () => ({
  requireAdminClient: (...args: unknown[]) => mockRequireAdminClient(...args),
}))

jest.mock('@/lib/booking/service', () => ({
  createBooking: (...args: unknown[]) => mockCreateBooking(...args),
}))

jest.mock('@/lib/calendar/google', () => ({
  deleteCalendarEvent: jest.fn(),
  updateCalendarEvent: jest.fn(),
}))

import { createRecurringBookings } from '@/lib/admin/actions'

function makeSupabaseMock() {
  // Precisa servir dois formatos de chamada sobre o mesmo `.update().eq(...)`:
  // o vínculo de recurrence_group_id (createRecurringBookings, `await ...eq()`
  // direto) e a confirmação dentro de createBookingAsAdmin
  // (`...eq().select('gcal_event_id').single()`).
  const chain = {
    select: jest.fn().mockReturnValue({ single: jest.fn().mockResolvedValue({ data: { gcal_event_id: null }, error: null }) }),
    then: (resolve: (value: { error: null }) => void) => resolve({ error: null }),
  }
  const eq = jest.fn().mockReturnValue(chain)
  const update = jest.fn().mockReturnValue({ eq })
  return { from: jest.fn().mockReturnValue({ update }) }
}

let bookingCounter = 0
function successfulBooking(params: { starts_at: string }) {
  bookingCounter += 1
  return Promise.resolve({
    success: true,
    token: `tok-${bookingCounter}`,
    booking: { id: `b-${bookingCounter}`, starts_at: params.starts_at, ends_at: params.starts_at },
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  bookingCounter = 0
  mockRequireAdminClient.mockResolvedValue(makeSupabaseMock())
})

const baseFields = {
  customer_name: 'Cliente 1',
  customer_phone: '(12) 99999-0000',
  service_id: 'svc-1',
  location: 'clinic' as const,
}

describe('createRecurringBookings', () => {
  it('aceita sessões em dias/horários diferentes entre si, todas com o mesmo recurrence_group_id', async () => {
    mockCreateBooking.mockImplementation((_client, params) => successfulBooking(params))

    const sessions = [
      { starts_at: '2026-09-01T09:00:00-03:00' }, // terça 9h
      { starts_at: '2026-09-08T09:00:00-03:00' }, // terça seguinte, mesmo horário
      { starts_at: '2026-09-17T14:00:00-03:00' }, // quinta, horário diferente
    ]

    const result = await createRecurringBookings({ ...baseFields, sessions })

    expect(result.failures).toHaveLength(0)
    expect(result.successes).toHaveLength(3)

    const calledStartsAt = mockCreateBooking.mock.calls.map(([, params]) => params.starts_at)
    expect(calledStartsAt).toEqual(sessions.map((s) => s.starts_at))

    const uniqueGroups = new Set(result.successes.map((b: { recurrence_group_id: string }) => b.recurrence_group_id))
    expect(uniqueGroups.size).toBe(1)
  })

  it('tenta de novo o vínculo à série se o primeiro update falhar por um erro transitório', async () => {
    let linkAttempts = 0
    const chain = {
      select: () => ({ single: () => Promise.resolve({ data: { gcal_event_id: null }, error: null }) }),
      then: (resolve: (v: { error: { message: string } | null }) => void) => {
        linkAttempts += 1
        resolve(linkAttempts === 1 ? { error: { message: 'network blip' } } : { error: null })
      },
    }
    const eq = jest.fn().mockReturnValue(chain)
    const update = jest.fn().mockReturnValue({ eq })
    mockRequireAdminClient.mockResolvedValue({ from: jest.fn().mockReturnValue({ update }) })
    mockCreateBooking.mockImplementation((_client, params) => successfulBooking(params))

    const result = await createRecurringBookings({
      ...baseFields,
      sessions: [{ starts_at: '2026-09-01T09:00:00-03:00' }],
    })

    expect(linkAttempts).toBe(2)
    expect(result.failures).toHaveLength(0)
    expect(result.successes).toHaveLength(1)
  })

  it('reporta a sessão em conflito sem abortar as demais da série', async () => {
    mockCreateBooking.mockImplementation((_client, params) => {
      if (params.starts_at === '2026-09-08T09:00:00-03:00') {
        return Promise.resolve({ success: false, error: 'Este horário acabou de ser reservado. Escolha outro.' })
      }
      return successfulBooking(params)
    })

    const sessions = [
      { starts_at: '2026-09-01T09:00:00-03:00' },
      { starts_at: '2026-09-08T09:00:00-03:00' },
      { starts_at: '2026-09-17T14:00:00-03:00' },
    ]

    const result = await createRecurringBookings({ ...baseFields, sessions })

    expect(result.successes).toHaveLength(2)
    expect(result.failures).toHaveLength(1)
    expect(result.failures[0].error).toMatch(/reservado/)
    expect(result.failures[0].date).toBe('2026-09-08T09:00:00-03:00')
  })
})
