import { AuthError } from '@supabase/supabase-js'
import { useId, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../auth/context'
import styles from './LoginPage.module.css'

type Mode = 'sign-in' | 'sign-up'

export function LoginPage() {
  const { session, signIn, signUp, startDemo } = useAuth()
  const id = useId()
  const [mode, setMode] = useState<Mode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState<'form' | 'demo' | null>(null)

  if (session) return <Navigate to="/" replace />

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setBusy('form')
    try {
      if (mode === 'sign-in') {
        await signIn(email, password)
      } else {
        const needsConfirmation = await signUp(email, password)
        if (needsConfirmation) setNotice(`Check ${email} for a link to confirm your account.`)
      }
    } catch (caught) {
      setError(caught instanceof AuthError ? caught.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(null)
    }
  }

  const handleDemo = async () => {
    setError(null)
    setBusy('demo')
    try {
      await startDemo()
    } catch {
      setError("Couldn't start the demo. Try again in a moment.")
      setBusy(null)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <p className={styles.wordmark}>Kukkaro</p>
        <h1>See where your money goes each month.</h1>
        <p className={styles.lead}>
          Log expenses in seconds, set a budget for each category and spot overspending before the month ends.
        </p>
        <button type="button" className={`button ${styles.demo}`} onClick={handleDemo} disabled={busy !== null}>
          {busy === 'demo' ? 'Setting up the demo…' : 'Try the demo'}
        </button>
        <p className={styles.demoNote}>No sign-up. Opens a private demo account with sample expenses.</p>
      </div>

      <div className={styles.card}>
        <div className={styles.tabs} role="group" aria-label="Account">
          <button type="button" aria-pressed={mode === 'sign-in'} onClick={() => setMode('sign-in')}>
            Sign in
          </button>
          <button type="button" aria-pressed={mode === 'sign-up'} onClick={() => setMode('sign-up')}>
            Create account
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor={`${id}-email`}>Email</label>
            <input
              id={`${id}-email`}
              className="input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor={`${id}-password`}>Password</label>
            <input
              id={`${id}-password`}
              className="input"
              type="password"
              autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
              minLength={mode === 'sign-up' ? 8 : undefined}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {mode === 'sign-up' && <p className={styles.hint}>At least 8 characters.</p>}
          </div>

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className={styles.notice} role="status">
              {notice}
            </p>
          )}

          <button type="submit" className="button" data-variant="quiet" disabled={busy !== null}>
            {busy === 'form' ? 'One moment…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  )
}
