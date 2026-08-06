import { signupSchema, forgotPasswordSchema } from '@/lib/validations/auth'

describe('signupSchema', () => {
  const valid = {
    first_name: 'Ana',
    last_name: 'Silva',
    phone: '(11) 98765-4321',
    email: 'ana@example.com',
    email_confirm: 'ana@example.com',
    password: 'senha1234',
    password_confirm: 'senha1234',
  }

  it('accepts a fully valid payload', () => {
    expect(signupSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects an invalid phone format', () => {
    const result = signupSchema.safeParse({ ...valid, phone: '11987654321' })
    expect(result.success).toBe(false)
  })

  it('rejects mismatched emails', () => {
    const result = signupSchema.safeParse({ ...valid, email_confirm: 'other@example.com' })
    expect(result.success).toBe(false)
  })

  it('rejects mismatched passwords', () => {
    const result = signupSchema.safeParse({ ...valid, password_confirm: 'outrasenha' })
    expect(result.success).toBe(false)
  })

  it('rejects a password shorter than 8 characters', () => {
    const result = signupSchema.safeParse({ ...valid, password: 'abc123', password_confirm: 'abc123' })
    expect(result.success).toBe(false)
  })
})

describe('forgotPasswordSchema', () => {
  it('accepts a valid email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'a@a.com' }).success).toBe(true)
  })

  it('rejects an invalid email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'not-an-email' }).success).toBe(false)
  })
})
