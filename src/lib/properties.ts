import type { Property } from '../types'

export function deriveStatus(
  property: Pick<Property, 'rate' | 'occupancy'>,
  portfolioAvgRate: number,
): Property['status'] {
  if (property.rate < portfolioAvgRate * 0.85 && property.occupancy > 80) return 'underpriced'
  if (property.occupancy < 50) return 'needs-review'
  return 'active'
}

export function exportCSV(rows: Property[], filename = 'properties.csv') {
  const headers = ['Name', 'Location', 'Type', 'Rate', 'Occupancy', 'Revenue MTD', 'Status']
  const lines = rows.map((p) =>
    [
      `"${p.name}"`,
      `"${p.location ?? ''}"`,
      p.type ?? '',
      p.rate,
      p.occupancy,
      p.revenue_mtd,
      p.status,
    ].join(','),
  )
  const csv = [headers.join(','), ...lines].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
