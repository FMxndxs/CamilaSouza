'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useEffect } from 'react'
import { LoginForm } from '@/components/auth/LoginForm'
import { checkAdminLoginRateLimit } from '@/app/actions/auth'

export default function LoginPage() {
  const router = useRouter()
  const { isAuthenticated, loading } = useAuth()

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace('/admin')
    }
  }, [isAuthenticated, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="text-forest-800">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-sm border border-sage-200 p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-forest-800 mb-2">Painel Admin</h1>
            <p className="text-sage-600 text-sm">Faça login para gerenciar o atendimento</p>
          </div>
          <LoginForm
            onSuccess={() => router.push('/admin')}
            checkRateLimit={checkAdminLoginRateLimit}
          />
        </div>
      </div>
    </div>
  )
}
