'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginFormData } from '@/lib/validations/auth'
import { useAuth } from '@/hooks/useAuth'

export interface LoginFormProps {
  onSuccess: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { signIn } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  async function onSubmit(data: LoginFormData) {
    setServerError(null)
    const { error } = await signIn(data.email, data.password)
    if (error) {
      setServerError(error)
      return
    }
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* E-mail */}
      <div>
        <label htmlFor="login-email" className="block text-sm font-medium text-forest-800 mb-1.5">
          E-mail
        </label>
        <input
          id="login-email"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          {...register('email')}
          className="w-full px-4 py-2.5 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500 focus:border-transparent transition-all"
        />
        {errors.email && (
          <p role="alert" className="text-red-600 text-xs mt-1">{errors.email.message}</p>
        )}
      </div>

      {/* Senha */}
      <div>
        <label htmlFor="login-password" className="block text-sm font-medium text-forest-800 mb-1.5">
          Senha
        </label>
        <input
          id="login-password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          {...register('password')}
          className="w-full px-4 py-2.5 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500 focus:border-transparent transition-all"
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
        className="w-full flex items-center justify-center gap-2 bg-caramel-500 hover:bg-caramel-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
      >
        {isSubmitting ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  )
}
