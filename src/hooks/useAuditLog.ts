import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type AuditAction = 'insert' | 'update' | 'delete'

interface AuditLogRow {
  id: number
  actor_id: string | null
  action: AuditAction
  table_name: string
  record_id: string | null
  old_data: Record<string, unknown> | null
  new_data: Record<string, unknown> | null
  created_at: string
}

export interface AuditLogItem extends AuditLogRow {
  actor_name: string
}

export function useAuditLog() {
  const [logs, setLogs] = useState<AuditLogItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function load() {
      setLoading(true)
      setError(null)

      const [{ data: auditRows, error: auditError }, { data: profileRows, error: profilesError }] = await Promise.all([
        supabase
          .from('audit_log')
          .select('id, actor_id, action, table_name, record_id, old_data, new_data, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('profiles')
          .select('id, full_name'),
      ])

      if (!isMounted) return

      if (auditError || profilesError) {
        setError(auditError?.message ?? profilesError?.message ?? 'Unable to load audit log.')
        setLogs([])
        setLoading(false)
        return
      }

      const nameById = new Map<string, string>()
      ;(profileRows ?? []).forEach((profile) => {
        nameById.set(profile.id, profile.full_name ?? 'Unknown user')
      })

      const hydrated = (auditRows ?? []).map((row) => ({
        ...row,
        actor_name: row.actor_id ? (nameById.get(row.actor_id) ?? 'Unknown user') : 'System',
      }))

      setLogs(hydrated as AuditLogItem[])
      setLoading(false)
    }

    void load()

    return () => {
      isMounted = false
    }
  }, [])

  return { logs, loading, error }
}
