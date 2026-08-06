import { render, screen, fireEvent } from '@testing-library/react'
import Header from '@/components/layout/Header'

const mockOpenModal = jest.fn()
const mockSignOut = jest.fn()

let mockAuth: { isAuthenticated: boolean; profile: { first_name: string } | null; signOut: () => void }

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockAuth,
}))

jest.mock('@/lib/store/authModalStore', () => ({
  useAuthModalStore: () => ({ openModal: mockOpenModal }),
}))

describe('Header', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockAuth = { isAuthenticated: false, profile: null, signOut: mockSignOut }
  })

  it('CTA "Agendar" points to /agendar, not WhatsApp', () => {
    render(<Header />)
    const link = screen.getByRole('link', { name: /agendar/i })
    expect(link).toHaveAttribute('href', '/agendar')
  })

  it('shows "Entrar / Criar conta" when logged out', () => {
    render(<Header />)
    fireEvent.click(screen.getByRole('button', { name: /entrar.*criar conta/i }))
    expect(mockOpenModal).toHaveBeenCalledWith('login')
  })

  it('shows the customer name and a sign-out option when logged in', () => {
    mockAuth = { isAuthenticated: true, profile: { first_name: 'Ana' }, signOut: mockSignOut }
    render(<Header />)
    fireEvent.click(screen.getByRole('button', { name: /ana/i }))
    const signOutButton = screen.getByRole('button', { name: /sair/i })
    fireEvent.click(signOutButton)
    expect(mockSignOut).toHaveBeenCalled()
  })
})
