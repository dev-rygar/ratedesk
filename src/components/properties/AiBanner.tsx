import { useState, useEffect } from 'react'
import type { Property } from '../../types'

const DISMISSED_KEY = 'ratedesk_ai_banner_dismissed'

interface AiBannerProps {
  properties: Property[]
}

export function AiBanner({ properties }: AiBannerProps) {
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem(DISMISSED_KEY) === 'true'
  })

  const underpriced = properties.filter((p) => p.status === 'underpriced')

  useEffect(() => {
    if (dismissed) localStorage.setItem(DISMISSED_KEY, 'true')
  }, [dismissed])

  if (dismissed || underpriced.length === 0) return null

  return (
    <div
      style={{
        marginTop: 20,
        background: 'linear-gradient(180deg, var(--color-surface) 0%, var(--color-coral-soft) 140%)',
        border: '1px solid var(--color-coral-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}
    >
      {/* Pulsing icon */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-coral-border)',
            display: 'grid',
            placeItems: 'center',
            color: 'var(--color-coral-strong)',
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
            <path d="M12 2l2.39 4.84L20 8l-4 3.9.94 5.5L12 14.77 7.06 17.4 8 11.9 4 8l5.61-1.16L12 2z" />
          </svg>
        </div>
        <PulseRing />
      </div>

      {/* Body */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--color-coral-strong)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-coral)', display: 'inline-block' }} />
          Claude insight
        </div>
        <div style={{ fontSize: 13.5, color: 'var(--color-ink-2)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--color-ink)', fontWeight: 600 }}>
            {underpriced.length} {underpriced.length === 1 ? 'property' : 'properties'}
          </strong>{' '}
          {underpriced.length === 1 ? 'may be' : 'may be'} underpriced based on occupancy and portfolio
          average — raising rates could lift monthly revenue.{' '}
          <a
            href="#"
            style={{ color: 'var(--color-coral-strong)', fontWeight: 500, textDecoration: 'none' }}
            onClick={(e) => e.preventDefault()}
          >
            Click to review →
          </a>
        </div>
      </div>

      {/* CTA */}
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <button
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            height: 30,
            padding: '0 11px',
            borderRadius: 6,
            fontSize: 12.5,
            fontWeight: 500,
            cursor: 'pointer',
            border: 'none',
            fontFamily: 'inherit',
            background: 'var(--color-coral)',
            color: 'white',
          }}
        >
          Review suggestions
        </button>
      </div>

      {/* Dismiss */}
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        style={{
          width: 26,
          height: 26,
          borderRadius: 5,
          display: 'grid',
          placeItems: 'center',
          color: 'var(--color-muted)',
          cursor: 'pointer',
          background: 'none',
          border: 'none',
          flexShrink: 0,
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  )
}

function PulseRing() {
  return (
    <span
      style={{
        position: 'absolute',
        inset: -3,
        borderRadius: 11,
        border: '1.5px solid var(--color-coral)',
        opacity: 0.25,
        animation: 'ai-pulse 2.4s ease-in-out infinite',
        pointerEvents: 'none',
      }}
    />
  )
}
