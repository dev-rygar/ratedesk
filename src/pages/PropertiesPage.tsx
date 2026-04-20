import { useState } from 'react'
import type { CSSProperties } from 'react'
import { Topbar } from '../components/layout/Topbar'
import { StatCards } from '../components/properties/StatCards'
import { PropertiesTable } from '../components/properties/PropertiesTable'
import { AiBanner } from '../components/properties/AiBanner'
import { PropertyForm } from '../components/properties/PropertyForm'
import { Modal } from '../components/ui/Modal'
import { useProperties } from '../hooks/useProperties'
import { useProfile } from '../lib/AuthContext'
import { canEdit, canDelete } from '../lib/roles'
import { deriveStatus } from '../lib/properties'
import { supabase } from '../lib/supabase'
import type { Property } from '../types'
import type { PropertyFormData } from '../lib/validators'

type ModalMode = 'add' | 'edit' | null

export function PropertiesPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const { properties, isLive, loading, error, refetch } = useProperties(searchTerm)
  const { user, role } = useProfile()

  const [modalMode, setModalMode] = useState<ModalMode>(null)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [deletingProperty, setDeletingProperty] = useState<Property | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [toasts, setToasts] = useState<Array<{ id: number; tone: 'success' | 'error'; message: string }>>([])

  const userId = user?.id ?? null

  function openAdd() {
    setEditingProperty(null)
    setModalMode('add')
  }
  function openEdit(p: Property) {
    setEditingProperty(p)
    setModalMode('edit')
  }
  function closeModal() {
    setModalMode(null)
    setEditingProperty(null)
  }

  function pushToast(tone: 'success' | 'error', message: string) {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    setToasts((current) => [...current, { id, tone, message }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3200)
  }

  async function handleSave(data: PropertyFormData) {
    const portfolioAvg = properties.length
      ? properties.reduce((s, p) => s + p.rate, 0) / properties.length
      : data.rate
    const status = deriveStatus(data, portfolioAvg)

    if (modalMode === 'add') {
      const { error } = await supabase.from('properties').insert({
        ...data,
        owner_id: userId,
        status,
      })
      if (error) throw new Error(error.message)
      await refetch()
      pushToast('success', 'Property added successfully.')
    } else if (editingProperty) {
      const { error } = await supabase
        .from('properties')
        .update({ ...data, status, updated_at: new Date().toISOString() })
        .eq('id', editingProperty.id)
      if (error) throw new Error(error.message)
      await refetch()
      pushToast('success', 'Property updated successfully.')
    }
    closeModal()
  }

  async function handleConfirmDelete() {
    if (!deletingProperty) return
    setDeleteLoading(true)
    setDeleteError(null)
    const { error } = await supabase.from('properties').delete().eq('id', deletingProperty.id)
    setDeleteLoading(false)
    if (error) {
      setDeleteError(error.message)
      pushToast('error', `Delete failed: ${error.message}`)
    } else {
      await refetch()
      setDeletingProperty(null)
      pushToast('success', 'Property deleted successfully.')
    }
  }

  return (
    <>
      <div style={toastStackStyle}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            style={{
              ...toastStyle,
              borderColor: toast.tone === 'success' ? 'var(--color-green)' : 'var(--color-red)',
              background: toast.tone === 'success' ? 'var(--color-green-soft)' : 'var(--color-red-soft)',
              color: toast.tone === 'success' ? 'var(--color-green)' : 'var(--color-red)',
            }}
          >
            {toast.message}
          </div>
        ))}
      </div>

      <Topbar searchTerm={searchTerm} onSearch={setSearchTerm} />

      <div style={{ padding: '26px 28px 80px', maxWidth: 1400, width: '100%' }}>
        {/* Page head */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.015em', margin: 0, color: 'var(--color-ink)' }}>
              Properties
            </h1>
            <p style={{ fontSize: 13.5, color: 'var(--color-muted)', marginTop: 3 }}>
              Manage your portfolio and monitor performance in real time.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 2, borderBottom: '1px solid var(--color-border)', marginBottom: -1 }}>
            {['Overview', 'Listings', 'Operations', 'Archived'].map((tab, i) => (
              <div
                key={tab}
                title="Placeholder navigation — not wired in this build. Use the main Properties table below."
                style={{
                  padding: '8px 12px',
                  fontSize: 13,
                  color: i === 0 ? 'var(--color-ink)' : 'var(--color-muted)',
                  fontWeight: 500,
                  cursor: 'help',
                  borderBottom: i === 0 ? '2px solid var(--color-coral)' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                {tab}
              </div>
            ))}
          </div>
        </div>

        <StatCards properties={properties} isLive={isLive} loading={loading} />

        <PropertiesTable
          properties={properties}
          loading={loading}
          showAdd={role === 'admin' || role === 'operator'}
          onAddProperty={openAdd}
          onEdit={openEdit}
          onDelete={(p) => { setDeleteError(null); setDeletingProperty(p) }}
          canEdit={(p) => canEdit(role, p, userId)}
          canDelete={(p) => canDelete(role, p, userId)}
        />

        {error && (
          <p
            style={{
              marginTop: 10,
              fontSize: 13,
              color: 'var(--color-red)',
              background: 'var(--color-red-soft)',
              border: '1px solid var(--color-red)',
              borderRadius: 7,
              padding: '8px 12px',
            }}
          >
            Unable to load latest data: {error}
          </p>
        )}

        <AiBanner properties={properties} />
      </div>

      {/* Add / Edit modal */}
      <Modal
        isOpen={modalMode !== null}
        onClose={closeModal}
        title={modalMode === 'add' ? 'Add property' : 'Edit property'}
      >
        <PropertyForm
          initial={editingProperty ?? undefined}
          onSave={handleSave}
          onCancel={closeModal}
        />
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={deletingProperty !== null}
        onClose={() => setDeletingProperty(null)}
        title="Delete property"
        width={400}
      >
        <div style={{ padding: '20px 20px 0' }}>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-ink-2)', lineHeight: 1.6 }}>
            Are you sure you want to delete{' '}
            <strong style={{ color: 'var(--color-ink)' }}>{deletingProperty?.name}</strong>?
            This action cannot be undone.
          </p>
          {deleteError && (
            <p style={{ marginTop: 12, fontSize: 13, color: 'var(--color-red)', background: 'var(--color-red-soft)', border: '1px solid var(--color-red)', borderRadius: 6, padding: '8px 12px' }}>
              {deleteError}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 20px', marginTop: 16, borderTop: '1px solid var(--color-border)' }}>
          <button
            onClick={() => setDeletingProperty(null)}
            style={{ height: 34, padding: '0 14px', borderRadius: 7, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-ink-2)', fontWeight: 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmDelete}
            disabled={deleteLoading}
            style={{ height: 34, padding: '0 16px', borderRadius: 7, border: 'none', background: 'var(--color-red)', color: 'white', fontWeight: 500, fontSize: 13, cursor: deleteLoading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: deleteLoading ? 0.7 : 1 }}
          >
            {deleteLoading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </Modal>
    </>
  )
}

const toastStackStyle: CSSProperties = {
  position: 'fixed',
  top: 16,
  right: 18,
  zIndex: 250,
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
}

const toastStyle: CSSProperties = {
  minWidth: 240,
  maxWidth: 360,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid',
  fontSize: 13,
  fontWeight: 500,
  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
}
