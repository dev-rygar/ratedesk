import { useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export function LoginPage() {
  const navigate = useNavigate()
  const [isSignUp, setIsSignUp] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (isSignUp) {
      const { error: err } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      })
      if (err) {
        setError(err.message)
      } else {
        navigate('/')
      }
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password })
      if (err) {
        setError(err.message)
      } else {
        navigate('/')
      }
    }

    setLoading(false)
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--color-bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: '36px 32px',
          width: '100%',
          maxWidth: 380,
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: 'linear-gradient(135deg, var(--color-coral) 0%, var(--color-coral-strong) 100%)',
              display: 'grid',
              placeItems: 'center',
              color: 'white',
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            R
          </div>
          <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: '-0.01em' }}>RateDesk</span>
        </div>

        <h1
          style={{
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: '-0.015em',
            margin: '0 0 6px',
            color: 'var(--color-ink)',
          }}
        >
          {isSignUp ? 'Create your account' : 'Sign in to RateDesk'}
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--color-muted)', margin: '0 0 24px' }}>
          {isSignUp ? 'The first account becomes admin.' : 'Enter your credentials to continue.'}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {isSignUp && (
            <Field label="Full name">
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Smith"
                required
                style={inputStyle}
              />
            </Field>
          )}
          <Field label="Email">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              style={inputStyle}
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              style={inputStyle}
            />
          </Field>

          {error && (
            <p
              style={{
                fontSize: 13,
                color: 'var(--color-red)',
                background: 'var(--color-red-soft)',
                border: '1px solid var(--color-red)',
                borderRadius: 6,
                padding: '8px 12px',
                margin: 0,
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              height: 38,
              borderRadius: 7,
              background: loading ? 'var(--color-coral-border)' : 'var(--color-coral)',
              color: 'white',
              fontWeight: 500,
              fontSize: 13.5,
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              marginTop: 2,
            }}
          >
            {loading ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 20, textAlign: 'center' }}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => { setIsSignUp(!isSignUp); setError(null) }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-coral-strong)',
              fontWeight: 500,
              fontSize: 13,
              cursor: 'pointer',
              padding: 0,
              fontFamily: 'inherit',
            }}
          >
            {isSignUp ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  )
}

const inputStyle: CSSProperties = {
  height: 36,
  padding: '0 10px',
  border: '1px solid var(--color-border)',
  borderRadius: 7,
  background: 'var(--color-surface-2)',
  fontFamily: 'inherit',
  fontSize: 13.5,
  color: 'var(--color-ink)',
  outline: 'none',
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--color-ink-2)' }}>{label}</span>
      {children}
    </label>
  )
}
