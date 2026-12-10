import { Navigate, Outlet } from 'react-router'
import { useAuth } from './context'

export function RequireAuth() {
  const { session } = useAuth()
  if (session === undefined) return null // still reading the saved session
  return session ? <Outlet /> : <Navigate to="/login" replace />
}
