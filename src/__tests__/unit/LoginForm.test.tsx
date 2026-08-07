import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LoginForm } from '@/components/auth/LoginForm'
import { AuthProvider } from '@/lib/context/AuthContext'

describe('LoginForm', () => {
  const mockOnSuccess = jest.fn()

  const renderLoginForm = () => {
    return render(
      <AuthProvider>
        <LoginForm onSuccess={mockOnSuccess} />
      </AuthProvider>
    )
  }

  beforeEach(() => {
    mockOnSuccess.mockClear()
  })

  it('renders email and password inputs', () => {
    renderLoginForm()

    const emailInput = screen.getByPlaceholderText('seu@email.com')
    const passwordInput = screen.getByPlaceholderText('••••••••')

    expect(emailInput).toBeInTheDocument()
    expect(passwordInput).toBeInTheDocument()
  })

  it('validates email field', async () => {
    renderLoginForm()

    const submitButton = screen.getByRole('button', { name: /entrar/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/e-mail inválido/i)).toBeInTheDocument()
    })
  })

  it('validates password field', async () => {
    renderLoginForm()

    const emailInput = screen.getByPlaceholderText('seu@email.com')
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/senha deve ter pelo menos 6 caracteres/i)).toBeInTheDocument()
    })
  })

  it('requires both fields to be filled', async () => {
    renderLoginForm()

    const submitButton = screen.getByRole('button', { name: /entrar/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      const errorMessages = screen.getAllByRole('alert')
      expect(errorMessages.length).toBeGreaterThan(0)
    })
  })

  it('shows submit button with proper text', () => {
    renderLoginForm()

    const submitButton = screen.getByRole('button', { name: /entrar/i })
    expect(submitButton).toBeInTheDocument()
    expect(submitButton).not.toBeDisabled()
  })

  it('blocks submit and shows a message when checkRateLimit disallows it', async () => {
    const mockCheckRateLimit = jest.fn().mockResolvedValue({ allowed: false, retryAfterSeconds: 300 })
    render(
      <AuthProvider>
        <LoginForm onSuccess={mockOnSuccess} checkRateLimit={mockCheckRateLimit} />
      </AuthProvider>
    )

    fireEvent.change(screen.getByPlaceholderText('seu@email.com'), { target: { value: 'test@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /entrar/i }))

    await waitFor(() => {
      expect(screen.getByText(/muitas tentativas de login/i)).toBeInTheDocument()
    })
    expect(mockOnSuccess).not.toHaveBeenCalled()
  })
})
