import { useEffect, useState } from 'react'
import { getClientActivities, getClientById } from '../api/clients'
import type { Client, ClientActivity } from '../types/client'

interface UseClientReturn {
  client: Client | null
  activities: ClientActivity[]
  isLoading: boolean
  error: string | null
}

interface ClientResourceState {
  id: string | undefined
  client: Client | null
  activities: ClientActivity[]
  error: string | null
}

export function useClient(id: string | undefined): UseClientReturn {
  const [state, setState] = useState<ClientResourceState>({
    id: undefined,
    client: null,
    activities: [],
    error: null,
  })

  useEffect(() => {
    if (!id) return

    let cancelled = false

    Promise.all([getClientById(id), getClientActivities(id)])
      .then(([data, clientActivities]) => {
        if (!cancelled) {
          setState({
            id,
            client: data,
            activities: clientActivities,
            error: null,
          })
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to load client'
          setState({
            id,
            client: null,
            activities: [],
            error: message,
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const isCurrent = state.id === id
  const isLoading = Boolean(id) && !isCurrent

  return {
    client: isCurrent ? state.client : null,
    activities: isCurrent ? state.activities : [],
    isLoading,
    error: isCurrent ? state.error : null,
  }
}
