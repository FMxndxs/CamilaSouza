'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginFormData } from '@/lib/validations/auth'
import { useAuth } from '@/hooks/useAuth'
import { mapAuthError } from '@/lib/utils/authErrors'

export interface LoginFormProps {
  onSuccess: () => void
  onForgotPassword?: () => void
  /**
   * Checagem opcional antes de tentar o login (ex: rate limit por IP em
   * /admin/login — ver checkAdminLoginRateLimit). Se retornar `allowed: false`,
   * o submit é bloqueado sem nem chamar o Supabase Auth.
   */
  checkRateLimit?: () => Promise<{ allowed: boolean; retryAfterSeconds?: number }>
}

export function LoginForm({ onSuccess, onForgotPassword, checkRateLimit }: LoginFormProps) {
  const { signIn } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  async function onSubmit(data: LoginFormData) {
    setServerError(null)

    if (checkRateLimit) {
      const result = await checkRateLimit()
      if (!result.allowed) {
        const retryAfter = result.retryAfterSeconds || 600
        setServerError(`Muitas tentativas de login. Tente novamente em ${retryAfter} segundos.`)
        return
      }
    }

    const { error } = await signIn(data.email, data.password)
    if (error) {
      setServerError(mapAuthError(error, 'login'))
      return
    }
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* E-mail */}
      <div>
        <label htmlFor="login-email" className="block text-sm font-semibold text-forest-800 mb-1.5">
          E-mail
        </label>
        <input
          id="login-email"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          {...register('email')}
          className="w-full px-4 py-2.5 border border-sand-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500 focus:border-transparent transition-all"
        />
        {errors.email && (
          <p role="alert" className="text-red-600 text-xs mt-1">{errors.email.message}</p>
        )}
      </div>

      {/* Senha */}
      <div>
        <label htmlFor="login-password" className="block text-sm font-semibold text-forest-800 mb-1.5">
          Senha
        </label>
        <input
          id="login-password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          {...register('password')}
          className="w-full px-4 py-2.5 border border-sand-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500 focus:border-transparent transition-all"
        />
        {errors.password && (
          <p role="alert" className="text-red-600 text-xs mt-1">{errors.password.message}</p>
        )}
      </div>

      {/* Server error */}
      {serverError && (
        <p role="alert" className="text-red-600 text-sm bg-red-50 rounded-lg py-2.5 px-3 border border-red-200">
          {serverError}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 rounded-full bg-forest-800 py-3 font-body text-sm text-cream-50 transition-colors hover:bg-sage-600 disabled:opacity-60"
      >
        {isSubmitting ? 'Entrando...' : 'Entrar'}
      </button>

      {onForgotPassword && (
        <div className="text-center">
          <button
            type="button"
            onClick={onForgotPassword}
            className="font-body text-sm text-forest-800 transition-colors hover:text-forest-800"
          >
            Esqueceu a senha?
          </button>
        </div>
      )}
    </form>
  )
}
