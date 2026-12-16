import { useCallback } from 'react'
import { propertyService } from '../services/propertyService'
import type { PropertyFilters } from '../types/property'
import { useAsyncEffect } from './useAsyncState'

export function useProperties(filters: PropertyFilters) {
  const fetchProperties = useCallback(
    () => propertyService.getProperties(filters),
    [filters],
  )

  const { data, loading, error, refetch } = useAsyncEffect(fetchProperties, [
    filters.search,
    filters.status,
    filters.propertyType,
  ])

  return {
    properties: data ?? [],
    loading,
    error,
    refetch,
  }
}
