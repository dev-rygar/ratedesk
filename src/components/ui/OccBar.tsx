function occColor(v: number) {
  if (v >= 80) return 'oklch(0.58 0.12 155)'
  if (v >= 65) return 'oklch(0.65 0.10 75)'
  return 'oklch(0.68 0.13 30)'
}

export function OccBar({ value }: { value: number }) {
  return (
    <div style={{ minWidth: 140 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            flex: 1,
            height: 6,
            background: 'var(--color-surface-2)',
            borderRadius: 999,
            overflow: 'hidden',
            border: '1px solid var(--color-border)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${value}%`,
              background: occColor(value),
              borderRadius: 999,
            }}
          />
        </div>
        <span
          style={{
            fontSize: 12.5,
            color: 'var(--color-ink-2)',
            minWidth: 32,
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 500,
          }}
        >
          {value}%
        </span>
      </div>
    </div>
  )
}
