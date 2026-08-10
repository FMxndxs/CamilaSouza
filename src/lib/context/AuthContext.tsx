'use client'

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/browser'
import type { UserProfile } from '@/types/domain' 

interface SignUpParams {
  email: string
  password: string
  first_name: string
  last_name: string
  phone: string
}

interface AuthContextValue {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (params: SignUpParams) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: string | null }>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  const supabase = useMemo(() => {
    try {
      return createClient()
    } catch {
      // Supabase not configured
      return null
    }
  }, [])

  const fetchProfile = useCallback(async (userId: string) => {
    if (!supabase) return
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('profiles').select('*').eq('id', userId).maybeSingle() as any)
      setProfile(data || null)
    } catch {
      setProfile(null)
    }
  }, [supabase])

  const fetchIsAdmin = useCallback(async (userId: string) => {
    if (!supabase) return
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('admin_users').select('user_id').eq('user_id', userId).maybeSingle() as any)
      setIsAdmin(!!data)
    } catch {
      setIsAdmin(false)
    }
  }, [supabase])

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id)
  }, [user, fetchProfile])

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
        if (user) {
          await Promise.all([fetchProfile(user.id), fetchIsAdmin(user.id)])
        }
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    void fetchUser()
  }, [supabase, fetchProfile, fetchIsAdmin])

  useEffect(() => {
    if (!supabase) return

    // Listen for auth changes.
    // IMPORTANT: callback must NOT be async and must NOT await any Supabase call —
    // onAuthStateChange holds a Navigator Lock; awaiting supabase.* inside it would
    // request the same lock and deadlock. Fire fetches with `void` so they run after
    // the callback returns.
    const result = (supabase.auth.onAuthStateChange(
      (_event, session) => {
        const currentUser = session?.user ?? null
        setUser(currentUser)
        if (currentUser) {
          void fetchProfile(currentUser.id)
          void fetchIsAdmin(currentUser.id)
        } else {
          setProfile(null)
          setIsAdmin(false)
        }
      },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    )) as any
    const { data: { subscription } } = result

    return () => subscription.unsubscribe()
  }, [supabase, fetchProfile, fetchIsAdmin])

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

  const signUp = useCallback(async ({ email, password, first_name, last_name, phone }: SignUpParams) => {
    if (!supabase) {
      return { error: 'Supabase não está configurado' }
    }
    try {
      const { data, error } = await (supabase.auth.signUp({
        email,
        password,
        options: {
          // phone incluído para o trigger handle_new_user() persistir tudo atomicamente
          data: { first_name, last_name, phone },
        },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }) as any)
      if (error) {
        console.error('[Auth] signUp error:', error.message)
        return { error: error.message }
      }

      // Confirmação de e-mail obrigatória: sem sessão, sinaliza para a UI mostrar
      // "verifique seu e-mail" em vez de tratar como cadastro concluído.
      if (!data.session) {
        return { error: 'EMAIL_NOT_CONFIRMED' }
      }

      return { error: null }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      return { error: message }
    }
  }, [supabase])

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) {
      return { error: 'Supabase não está configurado' }
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.auth.resetPasswordForEmail(email) as any)
      if (error) {
        console.error('[Auth] resetPassword error:', error.message)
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
        profile,
        loading,
        isAuthenticated: !!user,
        isAdmin,
        signIn,
        signUp,
        signOut,
        resetPassword,
        refreshProfile,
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
