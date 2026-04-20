import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Property } from '../../types'
import { PropertyRow } from './PropertyRow'
import { exportCSV } from '../../lib/properties'

type SortCol = 'name' | 'type' | 'rate' | 'occupancy' | 'revenue_mtd' | 'status'
type SortDir = 'asc' | 'desc'

type TypeFilter = 'all' | NonNullable<Property['type']>
type StatusFilter = 'all' | Property['status']

const PAGE_SIZE = 5

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'beach', label: 'Beach' },
  { value: 'city', label: 'City' },
  { value: 'mountain', label: 'Mountain' },
  { value: 'luxury', label: 'Luxury' },
  { value: 'rural', label: 'Rural' },
]

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'needs-review', label: 'Needs review' },
  { value: 'underpriced', label: 'Underpriced' },
]

interface PropertiesTableProps {
  properties: Property[]
  loading?: boolean
  showAdd?: boolean
  onAddProperty?: () => void
  onEdit?: (p: Property) => void
  onDelete?: (p: Property) => void
  canEdit?: (p: Property) => boolean
  canDelete?: (p: Property) => boolean
}

export function PropertiesTable({
  properties,
  loading = false,
  showAdd = false,
  onAddProperty,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: PropertiesTableProps) {
  const [sortCol, setSortCol] = useState<SortCol>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [page, setPage] = useState(1)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [openFilterMenu, setOpenFilterMenu] = useState<'type' | 'status' | null>(null)

  function handleSort(col: SortCol) {
    if (col === sortCol) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortCol(col)
      setSortDir('asc')
    }
    setPage(1)
  }

  const filtered = properties.filter((p) => {
    if (typeFilter !== 'all' && p.type !== typeFilter) return false
    if (statusFilter !== 'all' && p.status !== statusFilter) return false
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    let av: string | number = a[sortCol] ?? ''
    let bv: string | number = b[sortCol] ?? ''
    if (typeof av === 'string') av = av.toLowerCase()
    if (typeof bv === 'string') bv = bv.toLowerCase()
    if (av < bv) return sortDir === 'asc' ? -1 : 1
    if (av > bv) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const sortIndicator = (col: SortCol) =>
    sortCol === col ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''

  const hasActiveFilters = typeFilter !== 'all' || statusFilter !== 'all'

  const thBase: CSSProperties = {
    textAlign: 'left',
    fontWeight: 500,
    fontSize: 12,
    color: 'var(--color-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '10px 16px',
    background: 'var(--color-surface-2)',
    borderBottom: '1px solid var(--color-border)',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    userSelect: 'none',
  }

  const toolbarRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!openFilterMenu) return
    function onDocMouseDown(e: MouseEvent) {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenFilterMenu(null)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpenFilterMenu(null)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openFilterMenu])

  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'visible',
      }}
    >
      {/* Card head */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 18px',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ fontSize: 14.5, fontWeight: 600, letterSpacing: '-0.005em' }}>
          {hasActiveFilters ? 'Filtered properties' : 'All properties'}{' '}
          <span
            style={{
              color: 'var(--color-muted)',
              fontWeight: 500,
              marginLeft: 6,
              cursor: hasActiveFilters ? 'help' : undefined,
            }}
            title={hasActiveFilters ? `Total in list: ${properties.length} (after search)` : undefined}
          >
            · {filtered.length}
            {hasActiveFilters && properties.length !== filtered.length ? (
              <span style={{ fontWeight: 400 }}> of {properties.length}</span>
            ) : null}
          </span>
        </div>
        <div ref={toolbarRef} style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <FilterDropdown
            label="Type"
            value={typeFilter}
            options={TYPE_OPTIONS}
            isOpen={openFilterMenu === 'type'}
            onOpenChange={(open) => setOpenFilterMenu(open ? 'type' : null)}
            onChange={(v) => {
              setTypeFilter(v as TypeFilter)
              setPage(1)
            }}
          />
          <FilterDropdown
            label="Status"
            value={statusFilter}
            options={STATUS_OPTIONS}
            isOpen={openFilterMenu === 'status'}
            onOpenChange={(open) => setOpenFilterMenu(open ? 'status' : null)}
            onChange={(v) => {
              setStatusFilter(v as StatusFilter)
              setPage(1)
            }}
          />
          <button
            type="button"
            onClick={() => exportCSV(sorted)}
            title="Download CSV of the rows currently shown in the table (after filters and sort)."
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              height: 28,
              padding: '0 10px',
              border: '1px solid var(--color-border)',
              borderRadius: 6,
              background: 'var(--color-surface)',
              fontSize: 12.5,
              color: 'var(--color-ink-2)',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 12, height: 12, color: 'var(--color-muted)' }}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export
          </button>
          {showAdd && onAddProperty && (
            <button
              type="button"
              onClick={onAddProperty}
              title="Add a new property to the table"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 28,
                padding: '0 11px',
                borderRadius: 6,
                background: 'var(--color-coral)',
                color: 'white',
                fontWeight: 500,
                fontSize: 12.5,
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                whiteSpace: 'nowrap',
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 13, height: 13 }}>
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add property
            </button>
          )}
        </div>
      </div>

      {/* Table — overflow hidden keeps bottom corners rounded; dropdowns live in toolbar above */}
      <div style={{ overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
        <thead>
          <tr>
            <th
              style={{ ...thBase, width: '30%', cursor: 'pointer' }}
              onClick={() => handleSort('name')}
              title="Click to sort by property name"
            >
              Property{sortIndicator('name')}
            </th>
            <th style={{ ...thBase, cursor: 'pointer' }} onClick={() => handleSort('type')} title="Click to sort by type">
              Type{sortIndicator('type')}
            </th>
            <th
              style={{ ...thBase, textAlign: 'right', cursor: 'pointer' }}
              onClick={() => handleSort('rate')}
              title="Click to sort by nightly rate"
            >
              Nightly rate{sortIndicator('rate')}
            </th>
            <th
              style={{ ...thBase, width: '16%', cursor: 'pointer' }}
              onClick={() => handleSort('occupancy')}
              title="Click to sort by occupancy"
            >
              Occupancy{sortIndicator('occupancy')}
            </th>
            <th
              style={{ ...thBase, textAlign: 'right', cursor: 'pointer' }}
              onClick={() => handleSort('revenue_mtd')}
              title="Click to sort by revenue (MTD)"
            >
              Revenue (MTD){sortIndicator('revenue_mtd')}
            </th>
            <th style={{ ...thBase, cursor: 'pointer' }} onClick={() => handleSort('status')} title="Click to sort by status">
              Status{sortIndicator('status')}
            </th>
            <th
              style={{ ...thBase, width: 30, cursor: 'help' }}
              title="Row actions (edit/delete when your role allows)"
            />
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td
                colSpan={7}
                style={{
                  padding: '48px 16px',
                  textAlign: 'center',
                  color: 'var(--color-muted)',
                  fontSize: 13.5,
                }}
              >
                Loading properties…
              </td>
            </tr>
          ) : pageRows.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                style={{
                  padding: '48px 16px',
                  textAlign: 'center',
                  color: 'var(--color-muted)',
                  fontSize: 13.5,
                }}
              >
                {hasActiveFilters && properties.length > 0
                  ? 'No properties match the Type / Status filters. Try All or adjust filters.'
                  : 'No properties found.'}
              </td>
            </tr>
          ) : (
            pageRows.map((p) => (
              <PropertyRow
                key={p.id}
                property={p}
                onEdit={onEdit && (!canEdit || canEdit(p)) ? onEdit : undefined}
                onDelete={onDelete && (!canDelete || canDelete(p)) ? onDelete : undefined}
              />
            ))
          )}
        </tbody>
      </table>
      </div>

      {/* Footer / pagination */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 18px',
          borderTop: '1px solid var(--color-border)',
          fontSize: 12.5,
          color: 'var(--color-muted)',
        }}
      >
        <div>
          Showing{' '}
          <strong style={{ color: 'var(--color-ink-2)' }}>
            {sorted.length === 0
              ? '0'
              : `${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, sorted.length)}`}
          </strong>{' '}
          of {sorted.length} {sorted.length === 1 ? 'property' : 'properties'}
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <PagiBtn
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            aria-label="Previous"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 12, height: 12 }}>
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </PagiBtn>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <PagiBtn key={n} active={n === currentPage} onClick={() => setPage(n)}>
              {n}
            </PagiBtn>
          ))}
          <PagiBtn
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 12, height: 12 }}>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </PagiBtn>
        </div>
      </div>
    </div>
  )
}

const filterTriggerStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  height: 28,
  padding: '0 10px',
  border: '1px solid var(--color-border)',
  borderRadius: 6,
  background: 'var(--color-surface)',
  fontSize: 12.5,
  color: 'var(--color-ink-2)',
  fontWeight: 500,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

function FilterDropdown({
  label,
  value,
  options,
  isOpen,
  onOpenChange,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onChange: (value: string) => void
}) {
  const display = options.find((o) => o.value === value)?.label ?? value
  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`${label} filter, current: ${display}`}
        title={`Filter table by ${label.toLowerCase()}`}
        onClick={() => onOpenChange(!isOpen)}
        style={{
          ...filterTriggerStyle,
          ...(isOpen
            ? {
                borderColor: 'var(--color-coral-border)',
                boxShadow: '0 0 0 2px var(--color-coral-soft)',
              }
            : {}),
        }}
      >
        <span style={{ whiteSpace: 'nowrap' }}>
          {label}{' '}
          <span style={{ color: 'var(--color-muted)', fontWeight: 400 }}>{display}</span>
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            width: 12,
            height: 12,
            color: 'var(--color-muted)',
            flexShrink: 0,
            transform: isOpen ? 'rotate(180deg)' : undefined,
            transition: 'transform 0.15s ease',
          }}
          aria-hidden
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {isOpen && (
        <div
          role="listbox"
          style={{
            position: 'absolute',
            top: 'calc(100% + 5px)',
            right: 0,
            minWidth: 172,
            padding: 4,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
            zIndex: 50,
          }}
        >
          {options.map((opt) => {
            const selected = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value)
                  onOpenChange(false)
                }}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px 10px',
                  marginBottom: 1,
                  border: 'none',
                  borderRadius: 6,
                  background: selected ? 'var(--color-coral-soft)' : 'transparent',
                  color: selected ? 'var(--color-coral-strong)' : 'var(--color-ink-2)',
                  fontSize: 13,
                  fontWeight: selected ? 600 : 500,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => {
                  if (!selected) e.currentTarget.style.background = 'var(--color-surface-2)'
                }}
                onMouseLeave={(e) => {
                  if (!selected) e.currentTarget.style.background = 'transparent'
                }}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

interface PagiBtnProps {
  children: ReactNode
  onClick?: () => void
  active?: boolean
  disabled?: boolean
  'aria-label'?: string
}

function PagiBtn({ children, onClick, active, disabled }: PagiBtnProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        minWidth: 26,
        height: 26,
        padding: '0 7px',
        borderRadius: 5,
        border: '1px solid var(--color-border)',
        background: active ? 'var(--color-ink)' : 'var(--color-surface)',
        color: active ? 'white' : 'var(--color-ink-2)',
        borderColor: active ? 'var(--color-ink)' : 'var(--color-border)',
        fontSize: 12.5,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        display: 'grid',
        placeItems: 'center',
        opacity: disabled ? 0.4 : 1,
      }}
    >
      {children}
    </button>
  )
}
