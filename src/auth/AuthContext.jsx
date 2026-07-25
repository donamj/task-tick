import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const value = {
    user: session?.user ?? null,
    loading,
    configured: isSupabaseConfigured,
    signInWithEmail: async (email) => {
      if (!isSupabaseConfigured) return { error: new Error('Supabase is not configured') }
      return supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin }
      })
    },
    signInWithGoogle: async () => {
      if (!isSupabaseConfigured) return { error: new Error('Supabase is not configured') }
      return supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin }
      })
    },
    signOut: async () => {
      if (!isSupabaseConfigured) return
      await supabase.auth.signOut()
    }
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
