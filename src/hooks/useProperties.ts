import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Property } from '../types'

export function useProperties(search: string) {
  const [allProperties, setAllProperties] = useState<Property[]>([])
  const [isLive, setIsLive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  const fetchAll = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })
    if (fetchError) {
      setError(fetchError.message)
      setLoading(false)
      return
    }
    setAllProperties((data as Property[]) ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    void fetchAll(true)

    const channel = supabase
      .channel('properties-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, () => {
        void fetchAll()
      })
      .subscribe((status) => {
        setIsLive(status === 'SUBSCRIBED')
      })

    channelRef.current = channel
    return () => { supabase.removeChannel(channel) }
  }, [fetchAll])

  const q = search.toLowerCase().trim()
  const properties = q
    ? allProperties.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.location ?? '').toLowerCase().includes(q),
      )
    : allProperties

  return { properties, isLive, loading, error, refetch: fetchAll }
}
