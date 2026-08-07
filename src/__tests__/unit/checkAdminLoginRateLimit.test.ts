const mockCheckRateLimit = jest.fn(
  (..._args: unknown[]): { allowed: boolean; retryAfterSeconds?: number } => ({ allowed: true })
)
const mockHeaders = jest.fn().mockResolvedValue(new Map([['x-forwarded-for', '1.2.3.4']]))

jest.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}))

jest.mock('@/lib/security/rateLimit', () => ({
  checkRateLimit: (...args: unknown[]) => mockCheckRateLimit(...args),
}))

import { checkAdminLoginRateLimit } from '@/app/actions/auth'

describe('checkAdminLoginRateLimit', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockHeaders.mockResolvedValue(new Map([['x-forwarded-for', '1.2.3.4']]))
    mockCheckRateLimit.mockReturnValue({ allowed: true })
  })

  it('checks the rate limit keyed by client IP', async () => {
    await checkAdminLoginRateLimit()
    expect(mockCheckRateLimit).toHaveBeenCalledWith('admin-login:1.2.3.4', 5, 10 * 60 * 1000)
  })

  it('blocks when the IP is rate-limited', async () => {
    mockCheckRateLimit.mockReturnValue({ allowed: false, retryAfterSeconds: 300 })
    const result = await checkAdminLoginRateLimit()
    expect(result).toEqual({ allowed: false, retryAfterSeconds: 300 })
  })
})
