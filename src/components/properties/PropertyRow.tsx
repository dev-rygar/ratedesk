import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Property } from '../../types'
import { Badge } from '../ui/Badge'
import { OccBar } from '../ui/OccBar'

const typeColors: Record<string, { bg: string; iconColor: string; dotColor: string }> = {
  beach:    { bg: 'oklch(0.94 0.04 220)', iconColor: 'oklch(0.55 0.14 225)', dotColor: 'oklch(0.58 0.14 225)' },
  city:     { bg: 'oklch(0.94 0.02 270)', iconColor: 'oklch(0.50 0.10 270)', dotColor: 'oklch(0.52 0.10 270)' },
  mountain: { bg: 'oklch(0.94 0.03 140)', iconColor: 'oklch(0.48 0.10 150)', dotColor: 'oklch(0.50 0.10 150)' },
  luxury:   { bg: 'oklch(0.95 0.04 50)',  iconColor: 'oklch(0.55 0.12 55)',  dotColor: 'oklch(0.58 0.12 55)'  },
  rural:    { bg: 'oklch(0.94 0.03 120)', iconColor: 'oklch(0.48 0.08 120)', dotColor: 'oklch(0.50 0.08 120)' },
}

function TypeIcon({ type }: { type: Property['type'] }) {
  switch (type) {
    case 'beach':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 18H2"/><path d="M12 18V7"/><path d="M5 18c0-4 3-7 7-7s7 3 7 7"/><circle cx="17" cy="5" r="2"/></svg>
    case 'city':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v18"/><path d="M14 10h5a1 1 0 0 1 1 1v11"/><path d="M4 22h16"/><path d="M8 7h2M8 11h2M8 15h2"/></svg>
    case 'mountain':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 20l6-10 4 6 3-4 5 8H3z"/><circle cx="7" cy="6" r="1.5"/></svg>
    case 'luxury':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.8 5.8 21 7 14 2 9.3 9 8.5 12 2"/></svg>
    default:
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  }
}

interface PropertyRowProps {
  property: Property
  onEdit?: (p: Property) => void
  onDelete?: (p: Property) => void
}

export function PropertyRow({ property: p, onEdit, onDelete }: PropertyRowProps) {
  const tc = typeColors[p.type ?? 'rural'] ?? typeColors.rural
  const tdBase: CSSProperties = { padding: '14px 16px', verticalAlign: 'middle' }

  return (
    <tr
      style={{ borderBottom: '1px solid var(--color-border)', cursor: 'pointer', transition: 'background .08s' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-2)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = '')}
    >
      {/* Property */}
      <td style={tdBase}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 240 }}>
          <div style={{ width: 40, height: 40, borderRadius: 7, background: tc.bg, display: 'grid', placeItems: 'center', flexShrink: 0, color: tc.iconColor }}>
            <span style={{ width: 18, height: 18, display: 'flex' }}><TypeIcon type={p.type} /></span>
          </div>
          <div>
            <div style={{ fontWeight: 500, color: 'var(--color-ink)' }}>{p.name}</div>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 1 }}>{p.location}</div>
          </div>
        </div>
      </td>

      {/* Type */}
      <td style={tdBase}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'var(--color-ink-2)', textTransform: 'capitalize' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: tc.dotColor }} />
          {p.type ?? '—'}
        </span>
      </td>

      {/* Rate */}
      <td style={{ ...tdBase, textAlign: 'right' }}>
        <span style={{ fontWeight: 500, color: 'var(--color-ink)' }}>${Number(p.rate).toLocaleString('en-US')}</span>
        <span style={{ color: 'var(--color-muted)', fontWeight: 400, fontSize: 12, marginLeft: 2 }}>/night</span>
      </td>

      {/* Occupancy */}
      <td style={tdBase}><OccBar value={p.occupancy} /></td>

      {/* Revenue MTD */}
      <td style={{ ...tdBase, textAlign: 'right', minWidth: 120 }}>
        <div style={{ fontWeight: 500 }}>
          ${Number(p.revenue_mtd).toLocaleString('en-US', { maximumFractionDigits: 0 })}
        </div>
      </td>

      {/* Status */}
      <td style={tdBase}><Badge status={p.status} /></td>

      {/* Actions */}
      <td style={{ ...tdBase, width: 40 }}>
        <RowAction
          onEdit={onEdit ? () => onEdit(p) : undefined}
          onDelete={onDelete ? () => onDelete(p) : undefined}
        />
      </td>
    </tr>
  )
}

function RowAction({ onEdit, onDelete }: { onEdit?: () => void; onDelete?: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  if (!onEdit && !onDelete) return null

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div
        className="row-action"
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o) }}
        style={{
          width: 26,
          height: 26,
          borderRadius: 5,
          display: 'grid',
          placeItems: 'center',
          color: 'var(--color-muted-2)',
          cursor: 'pointer',
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
          <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
        </svg>
      </div>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '100%',
            marginTop: 4,
            zIndex: 100,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
            minWidth: 130,
            overflow: 'hidden',
          }}
        >
          {onEdit && (
            <DropItem
              onClick={() => { setOpen(false); onEdit() }}
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              }
              label="Edit"
            />
          )}
          {onDelete && (
            <DropItem
              onClick={() => { setOpen(false); onDelete() }}
              danger
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                </svg>
              }
              label="Delete"
            />
          )}
        </div>
      )}
    </div>
  )
}

function DropItem({
  label,
  icon,
  onClick,
  danger,
}: {
  label: string
  icon: ReactNode
  onClick: () => void
  danger?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        width: '100%',
        padding: '8px 12px',
        border: 'none',
        background: hovered ? (danger ? 'var(--color-red-soft)' : 'var(--color-surface-2)') : 'transparent',
        color: danger ? 'var(--color-red)' : 'var(--color-ink-2)',
        fontSize: 13,
        fontWeight: 500,
        cursor: 'pointer',
        fontFamily: 'inherit',
        textAlign: 'left',
      }}
    >
      <span style={{ width: 14, height: 14, display: 'flex', flexShrink: 0 }}>{icon}</span>
      {label}
    </button>
  )
}
