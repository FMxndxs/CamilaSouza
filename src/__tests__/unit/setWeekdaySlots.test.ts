/**
 * K-B2.B1 — "horário livre" perto da meia-noite (ex.: 23:30) não pode gerar
 * `end_time` menor que `start_time`: isso viola o `check (end_time >
 * start_time)` de `availability_rules`. Como `setWeekdaySlots` já apagou as
 * linhas do dia antes de inserir as novas, um insert rejeitado deixava o dia
 * inteiro sem nenhum horário.
 */

const mockRequireAdminClient = jest.fn()

jest.mock('@/lib/auth/requireAdmin', () => ({
  requireAdminClient: (...args: unknown[]) => mockRequireAdminClient(...args),
}))

import { setWeekdaySlots } from '@/lib/admin/actions'

function makeSupabaseMock() {
  const eq = jest.fn().mockResolvedValue({ error: null })
  const del = jest.fn().mockReturnValue({ eq })
  const insert = jest.fn().mockResolvedValue({ error: null })
  return { from: jest.fn().mockReturnValue({ delete: del, insert }), _insert: insert }
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('setWeekdaySlots', () => {
  it('não deixa end_time menor que start_time para um horário perto da meia-noite', async () => {
    const supabase = makeSupabaseMock()
    mockRequireAdminClient.mockResolvedValue(supabase)

    const { error } = await setWeekdaySlots(2, ['23:30'])

    expect(error).toBeNull()
    const rows = supabase._insert.mock.calls[0][0]
    expect(rows).toHaveLength(1)
    expect(rows[0].start_time).toBe('23:30')
    expect(rows[0].end_time > rows[0].start_time).toBe(true)
  })
})
