import type { Client, SortOption } from '../types/client'

export function sortClients(clients: Client[], sortBy: SortOption): Client[] {
  return [...clients].sort((a, b) => {
    const dateA = new Date(a.lastContactAt).getTime()
    const dateB = new Date(b.lastContactAt).getTime()

    return sortBy === 'lastContactDesc' ? dateB - dateA : dateA - dateB
  })
}
