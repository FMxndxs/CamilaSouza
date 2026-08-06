/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { middleware } from '@/middleware'

const mockGetUser = jest.fn()
const mockMaybeSingle = jest.fn()

jest.mock('@supabase/ssr', () => ({
  createServerClient: () => ({
    auth: { getUser: mockGetUser },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mockMaybeSingle }) }) }),
  }),
}))

function makeRequest(pathname: string) {
  return new NextRequest(new URL(pathname, 'http://localhost:3000'))
}

describe('middleware', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-key',
    }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('passes through non-admin routes without checking auth', async () => {
    const res = await middleware(makeRequest('/servicos'))
    expect(mockGetUser).not.toHaveBeenCalled()
    expect(res.status).not.toBe(307)
  })

  it('leaves /admin/login untouched', async () => {
    const res = await middleware(makeRequest('/admin/login'))
    expect(mockGetUser).not.toHaveBeenCalled()
    expect(res.status).not.toBe(307)
  })

  it('redirects to / when not logged in on an admin route', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    const res = await middleware(makeRequest('/admin/agenda'))
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('http://localhost:3000/')
  })

  it('redirects to / when logged in but not in admin_users', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockMaybeSingle.mockResolvedValue({ data: null })
    const res = await middleware(makeRequest('/admin/agenda'))
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('http://localhost:3000/')
  })

  it('passes through when logged in and present in admin_users', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockMaybeSingle.mockResolvedValue({ data: { user_id: 'u1' } })
    const res = await middleware(makeRequest('/admin/agenda'))
    expect(res.status).not.toBe(307)
  })
})
