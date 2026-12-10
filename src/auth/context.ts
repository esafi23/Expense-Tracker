import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export type AuthState = {
  /** undefined while the saved session is still being read */
  session: Session | null | undefined
  isDemo: boolean
  signIn: (email: string, password: string) => Promise<void>
  /** Resolves to true when the account still needs email confirmation. */
  signUp: (email: string, password: string) => Promise<boolean>
  startDemo: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>')
  return auth
}
