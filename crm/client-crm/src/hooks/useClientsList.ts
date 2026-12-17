import { useEffect, useMemo } from 'react'
import { useClientsStore } from '../store/clientsStore'
import { filterClients } from '../utils/filterClients'
import { sortClients } from '../utils/sortClients'
import type { Client } from '../types/client'

interface UseClientsListReturn {
  clients: Client[]
  favoriteClients: Client[]
  allClients: Client[]
  isLoading: boolean
  error: string | null
  searchQuery: string
  statusFilter: ReturnType<typeof useClientsStore.getState>['statusFilter']
  sortBy: ReturnType<typeof useClientsStore.getState>['sortBy']
  setSearchQuery: (q: string) => void
  setStatusFilter: ReturnType<typeof useClientsStore.getState>['setStatusFilter']
  setSortBy: ReturnType<typeof useClientsStore.getState>['setSortBy']
}

export function useClientsList(): UseClientsListReturn {
  const {
    clients: rawClients,
    isLoading,
    error,
    searchQuery,
    statusFilter,
    sortBy,
    loadClients,
    setSearchQuery,
    setStatusFilter,
    setSortBy,
  } = useClientsStore()

  useEffect(() => {
    if (rawClients.length === 0 && !isLoading) {
      loadClients()
    }
  }, [rawClients.length, isLoading, loadClients])

  const filteredAndSortedClients = useMemo(
    () => sortClients(filterClients(rawClients, { query: searchQuery, status: statusFilter }), sortBy),
    [rawClients, searchQuery, statusFilter, sortBy],
  )
  const favoriteClients = useMemo(
    () => filteredAndSortedClients.filter((client) => client.isFavorite),
    [filteredAndSortedClients],
  )
  const clients = useMemo(
    () => [
      ...favoriteClients,
      ...filteredAndSortedClients.filter((client) => !client.isFavorite),
    ],
    [favoriteClients, filteredAndSortedClients],
  )

  return {
    clients,
    favoriteClients,
    allClients: rawClients,
    isLoading,
    error,
    searchQuery,
    statusFilter,
    sortBy,
    setSearchQuery,
    setStatusFilter,
    setSortBy,
  }
}
