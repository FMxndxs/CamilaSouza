import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AuthModal } from '@/components/auth/AuthModal'

const mockSignIn = jest.fn()
const mockSignUp = jest.fn()
const mockResetPassword = jest.fn()

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    signIn: mockSignIn,
    signUp: mockSignUp,
    resetPassword: mockResetPassword,
  }),
}))

describe('AuthModal', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows the login form by default', () => {
    render(<AuthModal isOpen onClose={jest.fn()} />)
    expect(screen.getByPlaceholderText('seu@email.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^entrar$/i })).toBeInTheDocument()
  })

  it('switches to the signup form', () => {
    render(<AuthModal isOpen onClose={jest.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /aba cadastro/i }))
    expect(screen.getByLabelText(/^nome$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^sobrenome$/i)).toBeInTheDocument()
  })

  it('switches to the forgot-password form and back', () => {
    render(<AuthModal isOpen onClose={jest.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /esqueceu a senha/i }))
    expect(screen.getByRole('button', { name: /enviar link/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /voltar para login/i }))
    expect(screen.getByRole('button', { name: /^entrar$/i })).toBeInTheDocument()
  })

  it('shows an email-confirmation notice instead of closing when signUp needs confirmation', async () => {
    mockSignUp.mockResolvedValue({ error: 'EMAIL_NOT_CONFIRMED' })
    const onClose = jest.fn()
    render(<AuthModal isOpen onClose={onClose} defaultTab="signup" />)

    fireEvent.change(screen.getByLabelText(/^nome$/i), { target: { value: 'Ana' } })
    fireEvent.change(screen.getByLabelText(/^sobrenome$/i), { target: { value: 'Silva' } })
    fireEvent.change(screen.getByLabelText(/telefone/i), { target: { value: '11987654321' } })
    fireEvent.change(screen.getByLabelText(/^e-mail$/i), { target: { value: 'ana@example.com' } })
    fireEvent.change(screen.getByLabelText(/confirmar e-mail/i), { target: { value: 'ana@example.com' } })
    fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha1234' } })
    fireEvent.change(screen.getByLabelText(/confirmar senha/i), { target: { value: 'senha1234' } })
    fireEvent.click(screen.getByRole('button', { name: /^criar conta$/i }))

    await waitFor(() => {
      expect(screen.getByText(/verifique seu e-mail/i)).toBeInTheDocument()
    })
    expect(onClose).not.toHaveBeenCalled()
  })
})
