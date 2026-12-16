import { useCallback } from 'react'
import { statsService } from '../services/statsService'
import { useAsyncEffect } from './useAsyncState'

export function useDashboardStats() {
  const fetchStats = useCallback(() => statsService.getStats(), [])

  const { data, loading, error, refetch } = useAsyncEffect(fetchStats, [])

  return {
    stats: data,
    loading,
    error,
    refetch,
  }
}
