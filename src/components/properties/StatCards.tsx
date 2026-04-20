import type { Property } from '../../types'
import type { ReactNode } from 'react'

interface StatCardsProps {
  properties: Property[]
  isLive: boolean
  loading?: boolean
}

function money(n: number) {
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

export function StatCards({ properties, isLive, loading = false }: StatCardsProps) {
  const total = properties.length
  const avgRate = total ? Math.round(properties.reduce((s, p) => s + p.rate, 0) / total) : 0
  const totalRevenue = properties.reduce((s, p) => s + p.revenue_mtd, 0)
  const avgOcc = total ? Math.round(properties.reduce((s, p) => s + p.occupancy, 0) / total) : 0

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 14,
        marginBottom: 22,
      }}
    >
      <StatCard
        label="Total properties"
        value={loading ? '...' : String(total)}
        isLive={isLive}
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        }
      />
      <StatCard
        label="Avg. nightly rate"
        value={loading ? '...' : money(avgRate)}
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        }
      />
      <StatCard
        label="Total monthly revenue"
        value={loading ? '...' : money(totalRevenue)}
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
        }
      />
      <StatCard
        label="Avg. occupancy"
        value={loading ? '...' : (
          <>
            {avgOcc}
            <span style={{ fontSize: 18, color: 'var(--color-muted)', fontWeight: 500 }}>%</span>
          </>
        )}
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        }
      />
    </div>
  )
}

interface StatCardProps {
  label: string
  value: ReactNode
  icon: ReactNode
  isLive?: boolean
}

function StatCard({ label, value, icon, isLive }: StatCardProps) {
  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        minHeight: 108,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12.5, color: 'var(--color-muted)', fontWeight: 500 }}>
          {label}
          {isLive !== undefined && (
            <span
              title={isLive ? 'Live' : 'Connecting…'}
              style={{
                display: 'inline-block',
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: isLive ? 'var(--color-green)' : 'var(--color-muted-2)',
                marginLeft: 7,
                verticalAlign: 'middle',
              }}
            />
          )}
        </span>
        <span style={{ width: 22, height: 22, display: 'grid', placeItems: 'center', color: 'var(--color-muted)' }}>
          <span style={{ width: 14, height: 14, display: 'flex' }}>{icon}</span>
        </span>
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 600,
          letterSpacing: '-0.02em',
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </div>
    </div>
  )
}
