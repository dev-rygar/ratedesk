import { useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import { propertySchema, type PropertyFormData } from '../../lib/validators'
import type { Property } from '../../types'

interface PropertyFormProps {
  initial?: Property
  onSave: (data: PropertyFormData) => Promise<void>
  onCancel: () => void
}

const TYPES = ['beach', 'city', 'mountain', 'luxury', 'rural'] as const

export function PropertyForm({ initial, onSave, onCancel }: PropertyFormProps) {
  const [values, setValues] = useState<PropertyFormData>({
    name: initial?.name ?? '',
    location: initial?.location ?? '',
    type: (initial?.type as PropertyFormData['type']) ?? 'beach',
    rate: initial?.rate ?? 0,
    occupancy: initial?.occupancy ?? 0,
    revenue_mtd: initial?.revenue_mtd ?? 0,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof PropertyFormData, string>>>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  function set<K extends keyof PropertyFormData>(key: K, val: PropertyFormData[K]) {
    setValues((v) => ({ ...v, [key]: val }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setServerError(null)

    const result = propertySchema.safeParse(values)
    if (!result.success) {
      const fieldErrors: typeof errors = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof PropertyFormData
        fieldErrors[key] = issue.message
      }
      setErrors(fieldErrors)
      return
    }

    setSaving(true)
    try {
      await onSave(result.data)
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = (hasError: boolean): CSSProperties => ({
    width: '100%',
    height: 36,
    padding: '0 10px',
    border: `1px solid ${hasError ? 'var(--color-red)' : 'var(--color-border)'}`,
    borderRadius: 7,
    background: hasError ? 'var(--color-red-soft)' : 'var(--color-surface-2)',
    fontFamily: 'inherit',
    fontSize: 13.5,
    color: 'var(--color-ink)',
    outline: 'none',
    boxSizing: 'border-box',
  })

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ padding: '20px 20px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Name */}
        <Field label="Property name" error={errors.name} required>
          <input
            type="text"
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="e.g. Seabreeze Cottage"
            style={inputStyle(!!errors.name)}
          />
        </Field>

        {/* Location */}
        <Field label="Location" error={errors.location}>
          <input
            type="text"
            value={values.location ?? ''}
            onChange={(e) => set('location', e.target.value)}
            placeholder="e.g. Outer Banks, NC · 2BR · Sleeps 5"
            style={inputStyle(!!errors.location)}
          />
        </Field>

        {/* Type */}
        <Field label="Property type" error={errors.type} required>
          <select
            value={values.type}
            onChange={(e) => set('type', e.target.value as PropertyFormData['type'])}
            style={{
              ...inputStyle(!!errors.type),
              appearance: 'none',
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {TYPES.map((t) => (
              <option key={t} value={t} style={{ textTransform: 'capitalize' }}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
        </Field>

        {/* Rate + Occupancy row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="Nightly rate ($)" error={errors.rate} required>
            <input
              type="number"
              min={1}
              step={0.01}
              value={values.rate || ''}
              onChange={(e) => set('rate', parseFloat(e.target.value) || 0)}
              placeholder="0.00"
              style={inputStyle(!!errors.rate)}
            />
          </Field>
          <Field label="Revenue MTD ($)" error={errors.revenue_mtd}>
            <input
              type="number"
              min={0}
              step={0.01}
              value={values.revenue_mtd || ''}
              onChange={(e) => set('revenue_mtd', parseFloat(e.target.value) || 0)}
              placeholder="0.00"
              style={inputStyle(!!errors.revenue_mtd)}
            />
          </Field>
        </div>

        {/* Occupancy slider */}
        <Field label={`Occupancy — ${values.occupancy}%`} error={errors.occupancy}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              type="range"
              min={0}
              max={100}
              value={values.occupancy}
              onChange={(e) => set('occupancy', parseInt(e.target.value))}
              style={{ flex: 1, accentColor: 'var(--color-coral)' }}
            />
            <input
              type="number"
              min={0}
              max={100}
              value={values.occupancy}
              onChange={(e) => set('occupancy', Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
              style={{ ...inputStyle(!!errors.occupancy), width: 64, flex: 'none', textAlign: 'center' }}
            />
          </div>
        </Field>

        {serverError && (
          <p
            style={{
              fontSize: 13,
              color: 'var(--color-red)',
              background: 'var(--color-red-soft)',
              border: '1px solid var(--color-red)',
              borderRadius: 6,
              padding: '8px 12px',
              margin: 0,
            }}
          >
            {serverError}
          </p>
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          padding: '16px 20px',
          marginTop: 16,
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          style={{
            height: 34,
            padding: '0 14px',
            borderRadius: 7,
            border: '1px solid var(--color-border)',
            background: 'transparent',
            color: 'var(--color-ink-2)',
            fontWeight: 500,
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          style={{
            height: 34,
            padding: '0 16px',
            borderRadius: 7,
            border: 'none',
            background: saving ? 'var(--color-coral-border)' : 'var(--color-coral)',
            color: 'white',
            fontWeight: 500,
            fontSize: 13,
            cursor: saving ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add property'}
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string
  error?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--color-ink-2)' }}>
        {label}
        {required && <span style={{ color: 'var(--color-red)', marginLeft: 2 }}>*</span>}
      </label>
      {children}
      {error && (
        <span style={{ fontSize: 12, color: 'var(--color-red)' }}>{error}</span>
      )}
    </div>
  )
}
