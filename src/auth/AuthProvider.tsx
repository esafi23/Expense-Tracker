import type { Session } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { seedDemoData } from '../api/expenses'
import { supabase } from '../api/supabase'
import { currentMonth } from '../utils/month'
import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    // fires once with the saved session (or null), then on every sign in and sign out
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  const value = useMemo(
    () => ({
      session,
      isDemo: session?.user.is_anonymous ?? false,

      async signIn(email: string, password: string) {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      },

      async signUp(email: string, password: string) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + window.location.pathname },
        })
        if (error) throw error
        return data.session === null
      },

      async startDemo() {
        const { error } = await supabase.auth.signInAnonymously()
        if (error) throw error
        await seedDemoData(currentMonth())
        // the dashboard may have loaded before the sample data existed
        await queryClient.invalidateQueries()
      },

      async signOut() {
        await supabase.auth.signOut()
        // never show one person's cached data to the next
        queryClient.clear()
      },
    }),
    [session, queryClient],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
