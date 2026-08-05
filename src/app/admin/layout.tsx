'use client'

import { useAuth } from '@/hooks/useAuth'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { AdminSidebar } from '@/components/layout/AdminSidebar'
import { AuthProvider } from '@/lib/context/AuthContext'

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, loading } = useAuth()
  const isLoginPage = pathname === '/admin/login'

  useEffect(() => {
    if (!loading && !isAuthenticated && !isLoginPage) {
      router.replace('/admin/login')
    }
  }, [isAuthenticated, loading, isLoginPage, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="text-forest-800">Carregando...</div>
      </div>
    )
  }

  // Show login page if not authenticated
  if (!isAuthenticated && isLoginPage) {
    return <>{children}</>
  }

  // Don't show sidebar on login page
  if (isLoginPage) {
    return <>{children}</>
  }

  // Show authenticated admin layout with sidebar
  return (
    <div className="flex h-screen bg-cream-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminLayoutContent>
        {children}
      </AdminLayoutContent>
    </AuthProvider>
  )
}
