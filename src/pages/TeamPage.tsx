import { TeamTable } from '../components/settings/TeamTable'
import { RoleGate } from '../components/ui/RoleGate'
import { Forbidden } from '../components/ui/Forbidden'

export function TeamPage() {
  return (
    <div style={{ padding: '26px 28px 80px', maxWidth: 1200, width: '100%' }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.015em', margin: 0 }}>Team</h1>
      <p style={{ color: 'var(--color-muted)', marginTop: 8, marginBottom: 18 }}>
        Manage account roles for your organization.
      </p>
      <RoleGate allow={['admin']} fallback={<Forbidden title="Team Settings" />}>
        <TeamTable />
      </RoleGate>
    </div>
  )
}
