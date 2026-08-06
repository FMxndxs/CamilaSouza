import { mapAuthError } from '@/lib/utils/authErrors'

describe('mapAuthError', () => {
  it('maps invalid login credentials', () => {
    expect(mapAuthError('Invalid login credentials', 'login')).toBe(
      'E-mail ou senha incorretos. Verifique seus dados.'
    )
  })

  it('maps already-registered email on signup', () => {
    expect(mapAuthError('User already registered', 'signup')).toBe(
      'Este e-mail já está cadastrado. Tente entrar ou recupere sua senha.'
    )
  })

  it('falls back to a generic message for unknown errors', () => {
    expect(mapAuthError('some obscure database error', 'signup')).toBe(
      'Não foi possível criar a conta. Tente novamente.'
    )
    expect(mapAuthError('some obscure database error', 'login')).toBe(
      'E-mail ou senha incorretos. Verifique seus dados.'
    )
  })
})
