import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { useAuditLog } from '../../hooks/useAuditLog'

interface AuditDiffRow {
  label: string
  before: string
  after: string
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object') return value as Record<string, unknown>
  return {}
}

function extractPropertyName(log: { old_data: Record<string, unknown> | null; new_data: Record<string, unknown> | null }) {
  const nextData = asRecord(log.new_data)
  const prevData = asRecord(log.old_data)
  return (nextData.name as string | undefined) ?? (prevData.name as string | undefined) ?? 'Unknown property'
}

function buildDiff(log: { old_data: Record<string, unknown> | null; new_data: Record<string, unknown> | null }): AuditDiffRow[] {
  const before = asRecord(log.old_data)
  const after = asRecord(log.new_data)

  return [
    { label: 'Name', before: String(before.name ?? '-'), after: String(after.name ?? '-') },
    { label: 'Rate', before: String(before.rate ?? '-'), after: String(after.rate ?? '-') },
    { label: 'Status', before: String(before.status ?? '-'), after: String(after.status ?? '-') },
  ]
}

function exportAuditCsv(logs: Array<{ created_at: string; actor_name: string; action: string; old_data: Record<string, unknown> | null; new_data: Record<string, unknown> | null }>) {
  const headers = ['Timestamp', 'Actor', 'Action', 'Property', 'Name Diff', 'Rate Diff', 'Status Diff']
  const rows = logs.map((log) => {
    const [name, rate, status] = buildDiff(log)
    return [
      new Date(log.created_at).toISOString(),
      `"${log.actor_name}"`,
      log.action,
      `"${extractPropertyName(log)}"`,
      `"${name.before} -> ${name.after}"`,
      `"${rate.before} -> ${rate.after}"`,
      `"${status.before} -> ${status.after}"`,
    ].join(',')
  })

  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'audit-log.csv'
  anchor.click()
  URL.revokeObjectURL(url)
}

export function AuditSettings() {
  const { logs, loading, error } = useAuditLog()

  const visibleLogs = useMemo(() => logs.slice(0, 100), [logs])

  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '14px 18px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ fontSize: 14.5, fontWeight: 600 }}>
          Audit log
          <span style={{ marginLeft: 6, color: 'var(--color-muted)', fontWeight: 500 }}>· {logs.length}</span>
        </div>
        <button
          onClick={() => exportAuditCsv(logs)}
          style={{
            height: 30,
            borderRadius: 7,
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-ink-2)',
            padding: '0 10px',
            fontSize: 12.5,
            fontWeight: 500,
            fontFamily: 'inherit',
            cursor: 'pointer',
          }}
        >
          Export CSV
        </button>
      </div>

      {error && (
        <div style={{ margin: 14, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--color-red)', background: 'var(--color-red-soft)', color: 'var(--color-red)', fontSize: 13 }}>
          {error}
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={thStyle}>Timestamp</th>
            <th style={thStyle}>Actor</th>
            <th style={thStyle}>Action</th>
            <th style={thStyle}>Property</th>
            <th style={thStyle}>Changes</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={5} style={emptyStyle}>Loading audit entries…</td>
            </tr>
          ) : visibleLogs.length === 0 ? (
            <tr>
              <td colSpan={5} style={emptyStyle}>No audit entries yet.</td>
            </tr>
          ) : (
            visibleLogs.map((log) => {
              const diff = buildDiff(log)
              return (
                <tr key={log.id} style={{ borderTop: '1px solid var(--color-border)' }}>
                  <td style={cellStyle}>
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td style={cellStyle}>{log.actor_name}</td>
                  <td style={cellStyle}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        borderRadius: 999,
                        border: '1px solid var(--color-border)',
                        padding: '2px 8px',
                        fontSize: 12,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        color: 'var(--color-ink-2)',
                        background: 'var(--color-surface-2)',
                      }}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td style={cellStyle}>{extractPropertyName(log)}</td>
                  <td style={cellStyle}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {diff.map((row) => (
                        <div key={row.label} style={{ fontSize: 12.5 }}>
                          <span style={{ color: 'var(--color-muted)' }}>{row.label}: </span>
                          <span style={{ color: 'var(--color-ink-2)' }}>{row.before}</span>
                          <span style={{ color: 'var(--color-muted)' }}>{' -> '}</span>
                          <span style={{ color: 'var(--color-ink)' }}>{row.after}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

const thStyle: CSSProperties = {
  textAlign: 'left',
  padding: '10px 16px',
  fontSize: 12,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: 'var(--color-muted)',
  background: 'var(--color-surface-2)',
  fontWeight: 500,
}

const cellStyle: CSSProperties = {
  padding: '12px 16px',
  verticalAlign: 'top',
  fontSize: 13,
  color: 'var(--color-ink-2)',
}

const emptyStyle: CSSProperties = {
  textAlign: 'center',
  padding: '44px 16px',
  color: 'var(--color-muted)',
  fontSize: 13.5,
}
