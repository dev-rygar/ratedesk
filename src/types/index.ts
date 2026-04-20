export interface Property {
  id: string
  owner_id: string
  name: string
  location: string | null
  type: 'beach' | 'city' | 'mountain' | 'luxury' | 'rural' | null
  rate: number
  occupancy: number
  revenue_mtd: number
  status: 'active' | 'needs-review' | 'underpriced'
  created_at: string
  updated_at: string
}
