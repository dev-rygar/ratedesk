import type { ReactNode } from 'react'
import { useProfile } from '../../lib/AuthContext'

type Role = 'admin' | 'operator' | 'viewer'

interface RoleGateProps {
  allow: Role[]
  children: ReactNode
  fallback?: ReactNode
}

export function RoleGate({ allow, children, fallback = null }: RoleGateProps) {
  const { role } = useProfile()
  if (!role || !allow.includes(role)) return <>{fallback}</>
  return <>{children}</>
}
