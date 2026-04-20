import { AuditSettings } from '../components/settings/AuditSettings'
import { RoleGate } from '../components/ui/RoleGate'
import { Forbidden } from '../components/ui/Forbidden'

export function AuditPage() {
  return (
    <div style={{ padding: '26px 28px 80px', maxWidth: 1400, width: '100%' }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.015em', margin: 0 }}>Audit Log</h1>
      <p style={{ color: 'var(--color-muted)', marginTop: 8, marginBottom: 18 }}>
        Review all property insert, update, and delete events.
      </p>
      <RoleGate allow={['admin']} fallback={<Forbidden title="Audit Log" />}>
        <AuditSettings />
      </RoleGate>
    </div>
  )
}
