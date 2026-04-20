import { z } from 'zod'

export const propertySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  location: z.string().optional(),
  type: z.enum(['beach', 'city', 'mountain', 'luxury', 'rural'], 'Select a property type'),
  rate: z.number('Rate is required').min(1, 'Rate must be at least $1'),
  occupancy: z.number().min(0).max(100),
  revenue_mtd: z.number().min(0),
})

export type PropertyFormData = z.infer<typeof propertySchema>
