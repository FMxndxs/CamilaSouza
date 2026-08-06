import { render, screen, waitFor, act } from '@testing-library/react'
import { AuthProvider, useAuth } from '@/lib/context/AuthContext'

const mockSignUp = jest.fn()
const mockGetUser = jest.fn()
const mockOnAuthStateChange = jest.fn()
const mockFrom = jest.fn()

jest.mock('@/lib/supabase/browser', () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
      onAuthStateChange: mockOnAuthStateChange,
      signUp: mockSignUp,
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
    },
    from: mockFrom,
  }),
}))

function Probe() {
  const { isAdmin, profile, signUp } = useAuth()
  return (
    <div>
      <span data-testid="isAdmin">{String(isAdmin)}</span>
      <span data-testid="profile">{profile ? profile.first_name : 'null'}</span>
      <button
        onClick={() =>
          signUp({
            email: 'a@a.com',
            password: 'senha1234',
            first_name: 'Ana',
            last_name: 'Silva',
            phone: '(11) 98765-4321',
          })
        }
      >
        signup
      </button>
    </div>
  )
}

function maybeSingleResult(data: unknown) {
  return { maybeSingle: () => Promise.resolve({ data, error: null }) }
}

describe('AuthContext (extended)', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockGetUser.mockResolvedValue({ data: { user: null } })
    mockOnAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: jest.fn() } } })
    mockFrom.mockImplementation(() => ({
      select: () => ({ eq: () => maybeSingleResult(null) }),
    }))
  })

  it('signUp without a session returns EMAIL_NOT_CONFIRMED', async () => {
    mockSignUp.mockResolvedValue({ data: { session: null, user: { id: 'u1' } }, error: null })

    let result: { error: string | null } | undefined
    function Trigger() {
      const { signUp } = useAuth()
      return (
        <button
          onClick={async () => {
            result = await signUp({
              email: 'a@a.com',
              password: 'senha1234',
              first_name: 'Ana',
              last_name: 'Silva',
              phone: '(11) 98765-4321',
            })
          }}
        >
          go
        </button>
      )
    }
    render(
      <AuthProvider>
        <Trigger />
      </AuthProvider>
    )
    await act(async () => {
      screen.getByText('go').click()
    })
    expect(result?.error).toBe('EMAIL_NOT_CONFIRMED')
  })

  it('isAdmin is false when no admin_users row exists for the user', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockImplementation((table: string) => ({
      select: () => ({ eq: () => maybeSingleResult(table === 'admin_users' ? null : { id: 'u1', first_name: 'Ana' }) }),
    }))

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('isAdmin').textContent).toBe('false')
    })
  })

  it('isAdmin is true when an admin_users row exists for the user', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockImplementation((table: string) => ({
      select: () => ({
        eq: () =>
          maybeSingleResult(
            table === 'admin_users' ? { user_id: 'u1' } : { id: 'u1', first_name: 'Ana' }
          ),
      }),
    }))

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('isAdmin').textContent).toBe('true')
    })
  })

  it('loads profile for the logged-in user', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockImplementation((table: string) => ({
      select: () => ({
        eq: () => maybeSingleResult(table === 'profiles' ? { id: 'u1', first_name: 'Ana' } : null),
      }),
    }))

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('profile').textContent).toBe('Ana')
    })
  })
})
