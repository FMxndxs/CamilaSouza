'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle } from 'lucide-react'
import { signupSchema, type SignupFormData } from '@/lib/validations/auth'
import { useAuth } from '@/hooks/useAuth'
import { formatPhoneBR } from '@/lib/utils/phoneMask'
import { mapAuthError } from '@/lib/utils/authErrors'

interface SignupFormProps {
  onSuccess: () => void
}

const inputClass =
  'w-full px-4 py-2.5 border border-sand-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500 focus:border-transparent transition-all'
const labelClass = 'block text-sm font-semibold text-forest-800 mb-1.5'
const errorClass = 'text-red-600 text-xs mt-1'

export function SignupForm({ onSuccess }: SignupFormProps) {
  const { signUp } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)
  const [emailConfirmation, setEmailConfirmation] = useState(false)
  const [phoneValue, setPhoneValue] = useState('')

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({ resolver: zodResolver(signupSchema) })

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const formatted = formatPhoneBR(e.target.value)
    setPhoneValue(formatted)
    setValue('phone', formatted, { shouldValidate: true })
  }

  async function onSubmit(data: SignupFormData) {
    setServerError(null)
    setEmailConfirmation(false)
    const { error } = await signUp({
      email: data.email,
      password: data.password,
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
    })
    if (error === 'EMAIL_NOT_CONFIRMED') {
      setEmailConfirmation(true)
      return
    }
    if (error) {
      setServerError(mapAuthError(error, 'signup'))
      return
    }
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="signup-first" className={labelClass}>Nome</label>
          <input
            id="signup-first"
            placeholder="Ana"
            autoComplete="given-name"
            {...register('first_name')}
            className={inputClass}
          />
          {errors.first_name && <p role="alert" className={errorClass}>{errors.first_name.message}</p>}
        </div>
        <div>
          <label htmlFor="signup-last" className={labelClass}>Sobrenome</label>
          <input
            id="signup-last"
            placeholder="Silva"
            autoComplete="family-name"
            {...register('last_name')}
            className={inputClass}
          />
          {errors.last_name && <p role="alert" className={errorClass}>{errors.last_name.message}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="signup-phone" className={labelClass}>Telefone</label>
        <input
          id="signup-phone"
          type="tel"
          placeholder="(11) 98765-4321"
          autoComplete="tel"
          value={phoneValue}
          onChange={handlePhoneChange}
          className={inputClass}
        />
        <input type="hidden" {...register('phone')} />
        {errors.phone && <p role="alert" className={errorClass}>{errors.phone.message}</p>}
      </div>

      <div>
        <label htmlFor="signup-email" className={labelClass}>E-mail</label>
        <input
          id="signup-email"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          {...register('email')}
          className={inputClass}
        />
        {errors.email && <p role="alert" className={errorClass}>{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="signup-email-confirm" className={labelClass}>Confirmar e-mail</label>
        <input
          id="signup-email-confirm"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          {...register('email_confirm')}
          className={inputClass}
        />
        {errors.email_confirm && <p role="alert" className={errorClass}>{errors.email_confirm.message}</p>}
      </div>

      <div>
        <label htmlFor="signup-password" className={labelClass}>Senha</label>
        <input
          id="signup-password"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          {...register('password')}
          className={inputClass}
        />
        {errors.password && <p role="alert" className={errorClass}>{errors.password.message}</p>}
      </div>

      <div>
        <label htmlFor="signup-password-confirm" className={labelClass}>Confirmar senha</label>
        <input
          id="signup-password-confirm"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          {...register('password_confirm')}
          className={inputClass}
        />
        {errors.password_confirm && <p role="alert" className={errorClass}>{errors.password_confirm.message}</p>}
      </div>

      {emailConfirmation && (
        <div role="status" className="flex items-start gap-2 rounded-lg bg-sage-600/10 py-2.5 px-3 text-sm font-semibold text-forest-800 uppercase tracking-[0.08em]">
          <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar.</span>
        </div>
      )}

      {serverError && (
        <p role="alert" className="text-red-600 text-sm bg-red-50 rounded-lg py-2.5 px-3 border border-red-200">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 rounded-full bg-forest-800 py-3 font-body text-sm text-cream-50 transition-colors hover:bg-sage-600 disabled:opacity-60"
      >
        {isSubmitting ? 'Criando conta...' : 'Criar conta'}
      </button>
    </form>
  )
}
