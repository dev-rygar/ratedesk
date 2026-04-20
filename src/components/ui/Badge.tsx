import type { Property } from '../../types'

const config: Record<
  Property['status'],
  { bg: string; color: string; dot: string; label: string }
> = {
  active: {
    bg: 'var(--color-green-soft)',
    color: 'var(--color-green)',
    dot: 'var(--color-green)',
    label: 'Active',
  },
  'needs-review': {
    bg: 'var(--color-amber-soft)',
    color: 'oklch(0.55 0.13 65)',
    dot: 'oklch(0.62 0.14 70)',
    label: 'Needs review',
  },
  underpriced: {
    bg: 'var(--color-coral-soft)',
    color: 'var(--color-coral-strong)',
    dot: 'var(--color-coral)',
    label: 'Underpriced',
  },
}

export function Badge({ status }: { status: Property['status'] }) {
  const c = config[status]
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 8px 3px 7px',
        borderRadius: 5,
        fontSize: 12,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        background: c.bg,
        color: c.color,
      }}
    >
      <span
        style={{ width: 5, height: 5, borderRadius: '50%', background: c.dot, flexShrink: 0 }}
      />
      {c.label}
    </span>
  )
}
