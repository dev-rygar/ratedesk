export function Forbidden({ title = '403 - Forbidden' }: { title?: string }) {
  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '30px 24px',
      }}
    >
      <h2 style={{ margin: 0, fontSize: 18, letterSpacing: '-0.01em' }}>{title}</h2>
      <p style={{ margin: '8px 0 0', color: 'var(--color-muted)', fontSize: 13.5, lineHeight: 1.6 }}>
        You do not have permission to view this page.
      </p>
    </div>
  )
}
