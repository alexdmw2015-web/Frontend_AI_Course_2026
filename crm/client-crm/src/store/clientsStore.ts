import { create } from 'zustand'
import type { Client, ClientStatus, SortOption, UpdateClientPayload } from '../types/client'
import { getClients, setClientFavorite as saveClientFavorite, updateClient } from '../api/clients'

interface ClientsState {
  clients: Client[]
  isLoading: boolean
  error: string | null
  isSaving: boolean
  saveError: string | null
  searchQuery: string
  statusFilter: ClientStatus | 'all'
  sortBy: SortOption
  loadClients: () => Promise<void>
  updateClient: (id: string, payload: UpdateClientPayload) => Promise<Client>
  setClientFavorite: (id: string, isFavorite: boolean) => Promise<Client>
  setSearchQuery: (query: string) => void
  setStatusFilter: (status: ClientStatus | 'all') => void
  setSortBy: (sortBy: SortOption) => void
}

export const useClientsStore = create<ClientsState>((set) => ({
  clients: [],
  isLoading: false,
  error: null,
  isSaving: false,
  saveError: null,
  searchQuery: '',
  statusFilter: 'all',
  sortBy: 'lastContactDesc',

  loadClients: async () => {
    set({ isLoading: true, error: null })
    try {
      const clients = await getClients()
      set({ clients, isLoading: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load clients'
      set({ error: message, isLoading: false })
    }
  },

  updateClient: async (id, payload) => {
    set({ isSaving: true, saveError: null })
    try {
      const client = await updateClient(id, payload)

      set((state) => ({
        clients: state.clients.map((item) => (item.id === id ? client : item)),
        isSaving: false,
      }))

      return client
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update client'
      set({ saveError: message, isSaving: false })
      throw err
    }
  },

  setClientFavorite: async (id, isFavorite) => {
    const client = await saveClientFavorite(id, isFavorite)
    set((state) => ({
      clients: state.clients.map((item) => (item.id === id ? client : item)),
    }))
    return client
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setStatusFilter: (status) => set({ statusFilter: status }),
  setSortBy: (sortBy) => set({ sortBy }),
}))
