import { Navigate } from 'react-router'
import { RequireAuth } from './auth/RequireAuth'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'

export const routes = [
  { path: '/login', element: <LoginPage /> },
  { element: <RequireAuth />, children: [{ index: true, element: <DashboardPage /> }] },
  { path: '*', element: <Navigate to="/" replace /> },
]
