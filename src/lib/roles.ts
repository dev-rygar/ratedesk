type Role = 'admin' | 'operator' | 'viewer' | null

export function canEdit(
  role: Role,
  property: { owner_id: string },
  userId: string | null,
): boolean {
  if (!role || !userId) return false
  if (role === 'admin') return true
  if (role === 'operator') return property.owner_id === userId
  return false
}

export function canDelete(
  role: Role,
  property: { owner_id: string },
  userId: string | null,
): boolean {
  return canEdit(role, property, userId)
}
