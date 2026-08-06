'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle, ArrowLeft } from 'lucide-react'
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validations/auth'
import { useAuth } from '@/hooks/useAuth'

interface ForgotPasswordFormProps {
  onBack: () => void
}

export function ForgotPasswordForm({ onBack }: ForgotPasswordFormProps) {
  const { resetPassword } = useAuth()
  const [sent, setSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({ resolver: zodResolver(forgotPasswordSchema) })

  async function onSubmit(data: ForgotPasswordFormData) {
    await resetPassword(data.email)
    // Sempre mostra sucesso — nunca revela se o e-mail existe na base.
    setSent(true)
  }

  if (sent) {
    return (
      <div className="space-y-3 py-4 text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-sage-600" />
        <p className="font-display text-lg text-forest-800">Link enviado!</p>
        <p className="font-body text-sm text-forest-800/70">
          Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mx-auto flex items-center gap-1 font-body text-sm text-sage-600 transition-colors hover:text-forest-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para login
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <p className="mb-4 font-body text-sm text-forest-800/70">
          Informe seu e-mail e enviaremos um link para redefinir sua senha.
        </p>
        <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-forest-800">
          E-mail
        </label>
        <input
          id="forgot-email"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          {...register('email')}
          className="w-full px-4 py-2.5 border border-sand-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500 focus:border-transparent transition-all"
        />
        {errors.email && <p role="alert" className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 rounded-full bg-sage-600 py-3 font-body text-sm text-cream-50 transition-colors hover:bg-forest-800 disabled:opacity-60"
      >
        {isSubmitting ? 'Enviando...' : 'Enviar link'}
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={onBack}
          className="mx-auto flex items-center gap-1 font-body text-xs text-forest-800/70 transition-colors hover:text-forest-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para login
        </button>
      </div>
    </form>
  )
}
