import { useRef } from 'react'
import type { ChangeEvent } from 'react'

interface TopbarProps {
  searchTerm: string
  onSearch: (v: string) => void
}

export function Topbar({ searchTerm, onSearch }: TopbarProps) {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const v = e.target.value
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => onSearch(v), 300)
  }

  return (
    <div
      style={{
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        padding: '12px 28px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      {/* Search */}
      <div style={{ position: 'relative', flex: '0 1 360px' }}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            position: 'absolute',
            left: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 15,
            height: 15,
            color: 'var(--color-muted)',
          }}
        >
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          defaultValue={searchTerm}
          onChange={handleChange}
          placeholder="Search properties, bookings, guests…"
          title="Filters by property name and location (debounced). Other entities shown in placeholder are not searchable yet."
          style={{
            width: '100%',
            height: 34,
            padding: '0 40px 0 34px',
            border: '1px solid var(--color-border)',
            borderRadius: 7,
            background: 'var(--color-surface-2)',
            fontFamily: 'inherit',
            fontSize: 13,
            color: 'var(--color-ink)',
            outline: 'none',
            cursor: 'text',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = 'var(--color-coral)'
            e.target.style.background = 'var(--color-surface)'
            e.target.style.boxShadow = '0 0 0 3px var(--color-coral-soft)'
          }}
          onBlur={(e) => {
            e.target.style.borderColor = 'var(--color-border)'
            e.target.style.background = 'var(--color-surface-2)'
            e.target.style.boxShadow = 'none'
          }}
        />
        <kbd
          title="Keyboard shortcut not implemented — visual only."
          style={{
            position: 'absolute',
            right: 8,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 4,
            padding: '1px 5px',
            fontSize: 10.5,
            color: 'var(--color-muted)',
            fontFamily: 'inherit',
            cursor: 'help',
          }}
        >
          ⌘K
        </kbd>
      </div>

      <div style={{ flex: 1 }} />

      {/* Date filter */}
      <button
        type="button"
        title="Date range is cosmetic for this demo — does not filter data."
        aria-label="Date range (not implemented)"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          height: 34,
          padding: '0 12px',
          border: '1px solid var(--color-border)',
          borderRadius: 7,
          background: 'var(--color-surface)',
          fontSize: 13,
          color: 'var(--color-ink-2)',
          cursor: 'help',
          fontWeight: 500,
          fontFamily: 'inherit',
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, color: 'var(--color-muted)' }}>
          <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        Apr 1 — Apr 30, 2026
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, marginLeft: 2 }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Bell */}
      <button
        type="button"
        aria-label="Notifications (not implemented)"
        title="Notifications are not implemented — this control is visual only."
        style={{
          width: 34,
          height: 34,
          borderRadius: 7,
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          display: 'grid',
          placeItems: 'center',
          cursor: 'help',
          color: 'var(--color-muted)',
          position: 'relative',
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15 }}>
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <span
          style={{
            position: 'absolute',
            top: 7,
            right: 8,
            width: 7,
            height: 7,
            background: 'var(--color-coral)',
            borderRadius: '50%',
            border: '1.5px solid var(--color-surface)',
          }}
        />
      </button>
    </div>
  )
}
