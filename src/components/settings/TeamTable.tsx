import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { supabase } from '../../lib/supabase'

type Role = 'admin' | 'operator' | 'viewer'

interface TeamProfile {
  id: string
  full_name: string | null
  email: string | null
  role: Role
  created_at: string
}

const ROLE_OPTIONS: Role[] = ['admin', 'operator', 'viewer']

function initials(name: string | null, id: string) {
  if (!name) return id.slice(0, 2).toUpperCase()
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function TeamTable() {
  const [profiles, setProfiles] = useState<TeamProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function loadProfiles() {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, created_at')
        .order('created_at', { ascending: true })

      if (!mounted) return

      if (fetchError) {
        setError(fetchError.message)
        setProfiles([])
      } else {
        setProfiles((data ?? []) as TeamProfile[])
      }
      setLoading(false)
    }

    void loadProfiles()
    return () => {
      mounted = false
    }
  }, [])

  const sorted = useMemo(
    () =>
      [...profiles].sort((a, b) => {
        const aRoleRank = ROLE_OPTIONS.indexOf(a.role)
        const bRoleRank = ROLE_OPTIONS.indexOf(b.role)
        if (aRoleRank !== bRoleRank) return aRoleRank - bRoleRank
        return a.created_at.localeCompare(b.created_at)
      }),
    [profiles],
  )

  async function updateRole(profileId: string, nextRole: Role) {
    setUpdatingId(profileId)
    setError(null)
    setNotice(null)
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ role: nextRole })
      .eq('id', profileId)

    setUpdatingId(null)

    if (updateError) {
      setError(updateError.message)
      return
    }

    setProfiles((current) =>
      current.map((profile) =>
        profile.id === profileId ? { ...profile, role: nextRole } : profile,
      ),
    )
    setNotice('Role updated successfully.')
  }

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
        }}
      >
        <div style={{ fontSize: 14.5, fontWeight: 600 }}>
          Team members
          <span style={{ marginLeft: 6, color: 'var(--color-muted)', fontWeight: 500 }}>
            · {profiles.length}
          </span>
        </div>
      </div>

      {error && (
        <div style={{ margin: 14, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--color-red)', background: 'var(--color-red-soft)', color: 'var(--color-red)', fontSize: 13 }}>
          {error}
        </div>
      )}
      {notice && !error && (
        <div style={{ margin: 14, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--color-green)', background: 'var(--color-green-soft)', color: 'var(--color-green)', fontSize: 13 }}>
          {notice}
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={thStyle}>Member</th>
            <th style={thStyle}>Email</th>
            <th style={thStyle}>Role</th>
            <th style={{ ...thStyle, textAlign: 'right' }}>Joined</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={4} style={emptyStateStyle}>Loading team…</td>
            </tr>
          ) : sorted.length === 0 ? (
            <tr>
              <td colSpan={4} style={emptyStateStyle}>No team members found.</td>
            </tr>
          ) : (
            sorted.map((profile) => (
              <tr key={profile.id} style={{ borderTop: '1px solid var(--color-border)' }}>
                <td style={cellStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: 'var(--color-surface-2)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-ink-2)',
                        fontWeight: 600,
                        fontSize: 11,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {initials(profile.full_name, profile.id)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, color: 'var(--color-ink)' }}>
                        {profile.full_name || 'Unnamed user'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{profile.id.slice(0, 8)}</div>
                    </div>
                  </div>
                </td>
                <td style={cellStyle}>
                  <span style={{ color: profile.email ? 'var(--color-ink-2)' : 'var(--color-muted)' }}>
                    {profile.email ?? 'Missing (run migration 002)'}
                  </span>
                </td>
                <td style={cellStyle}>
                  <select
                    value={profile.role}
                    disabled={updatingId === profile.id}
                    onChange={(event) => void updateRole(profile.id, event.target.value as Role)}
                    style={{
                      height: 30,
                      borderRadius: 7,
                      border: '1px solid var(--color-border)',
                      background: 'var(--color-surface)',
                      color: 'var(--color-ink-2)',
                      padding: '0 8px',
                      fontSize: 13,
                      fontFamily: 'inherit',
                    }}
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
                <td style={{ ...cellStyle, textAlign: 'right', color: 'var(--color-muted)' }}>
                  {new Date(profile.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))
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
  fontSize: 13.5,
  color: 'var(--color-ink-2)',
}

const emptyStateStyle: CSSProperties = {
  textAlign: 'center',
  padding: '44px 16px',
  color: 'var(--color-muted)',
  fontSize: 13.5,
}
