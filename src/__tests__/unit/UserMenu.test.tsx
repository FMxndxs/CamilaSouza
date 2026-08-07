import { render, screen, fireEvent } from '@testing-library/react'
import UserMenu from '@/components/layout/UserMenu'

let mockAuth: {
  isAuthenticated: boolean
  isAdmin: boolean
  profile: { first_name: string } | null
  signOut: () => void
}

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockAuth,
}))

describe('UserMenu', () => {
  beforeEach(() => {
    mockAuth = { isAuthenticated: true, isAdmin: false, profile: { first_name: 'Ana' }, signOut: jest.fn() }
  })

  it('shows "Painel admin" link only when isAdmin is true', () => {
    render(<UserMenu />)
    fireEvent.click(screen.getByText('Ana'))
    expect(screen.queryByText('Painel admin')).not.toBeInTheDocument()
  })

  it('shows "Painel admin" link pointing to /admin when isAdmin is true', () => {
    mockAuth.isAdmin = true
    render(<UserMenu />)
    fireEvent.click(screen.getByText('Ana'))
    expect(screen.getByText('Painel admin').closest('a')).toHaveAttribute('href', '/admin')
  })
})
