const mockGetUser = jest.fn()
const mockMaybeSingle = jest.fn()

function buildSupabaseMock() {
  return {
    auth: { getUser: () => mockGetUser() },
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: () => mockMaybeSingle() }),
      }),
    }),
  }
}

const mockCreateClient = jest.fn()

jest.mock('@/lib/supabase/server', () => ({
  createClient: () => mockCreateClient(),
}))

import { requireAdminClient } from '@/lib/auth/requireAdmin'

describe('requireAdminClient', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns null when Supabase is not configured', async () => {
    mockCreateClient.mockResolvedValue(null)
    expect(await requireAdminClient()).toBeNull()
  })

  it('returns null when there is no authenticated user', async () => {
    mockCreateClient.mockResolvedValue(buildSupabaseMock())
    mockGetUser.mockResolvedValue({ data: { user: null } })
    expect(await requireAdminClient()).toBeNull()
  })

  it('returns null when the user has no admin_users row', async () => {
    mockCreateClient.mockResolvedValue(buildSupabaseMock())
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } })
    mockMaybeSingle.mockResolvedValue({ data: null })
    expect(await requireAdminClient()).toBeNull()
  })

  it('returns the client when the user has an admin_users row', async () => {
    const client = buildSupabaseMock()
    mockCreateClient.mockResolvedValue(client)
    mockGetUser.mockResolvedValue({ data: { user: { id: 'admin-1' } } })
    mockMaybeSingle.mockResolvedValue({ data: { user_id: 'admin-1' } })
    expect(await requireAdminClient()).toBe(client)
  })
})
