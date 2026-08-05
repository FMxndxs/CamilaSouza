'use client'

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/browser'

interface AuthContextValue {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const supabase = useMemo(() => {
    try {
      return createClient()
    } catch {
      // Supabase not configured
      return null
    }
  }, [])

  useEffect(() => {
    const fetchUser = async () => {
      if (!supabase) {
        setLoading(false)
        return
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: { user } } = await (supabase.auth.getUser() as any)
        setUser(user || null)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    void fetchUser()
  }, [supabase])

  useEffect(() => {
    if (!supabase) return

    // Listen for auth changes
    const result = (supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null)
      },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    )) as any
    const { data: { subscription } } = result

    return () => subscription.unsubscribe()
  }, [supabase])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { error: 'Supabase não está configurado' }
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.auth.signInWithPassword({ email, password }) as any)
      if (error) {
        console.error('[Auth] signIn error:', error.message)
        return { error: error.message }
      }
      return { error: null }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      return { error: message }
    }
  }, [supabase])

  const signOut = useCallback(async () => {
    if (!supabase) return
    try {
      await supabase.auth.signOut({ scope: 'local' })
    } catch (err) {
      console.error('[Auth] signOut error:', err)
    }
  }, [supabase])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
