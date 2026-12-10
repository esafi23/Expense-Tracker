import type { Session } from '@supabase/supabase-js'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import { AuthContext, type AuthState } from '../auth/context'
import { routes } from '../routes'

const fakeSession = (isAnonymous: boolean) => ({ user: { id: 'user-1', is_anonymous: isAnonymous } }) as Session

/** Renders the real routes at a URL with a fake auth state. The data layer is mocked per test file. */
export function renderApp(url: string, auth: Partial<AuthState> & { signedIn?: boolean; demo?: boolean } = {}) {
  const { signedIn = true, demo = false, ...overrides } = auth
  const value: AuthState = {
    session: signedIn ? fakeSession(demo) : null,
    isDemo: demo,
    signIn: vi.fn(),
    signUp: vi.fn(),
    startDemo: vi.fn(),
    signOut: vi.fn(),
    ...overrides,
  }

  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(routes, { initialEntries: [url] })

  return {
    auth: value,
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthContext value={value}>
          <RouterProvider router={router} />
        </AuthContext>
      </QueryClientProvider>,
    ),
  }
}
