import type { Client, ClientStatus } from '../types/client'

interface FilterParams {
  query: string
  status: ClientStatus | 'all'
}

export function filterClients(clients: Client[], { query, status }: FilterParams): Client[] {
  const normalized = query.trim().toLowerCase()

  return clients.filter((client) => {
    const matchesQuery =
      normalized === '' ||
      client.name.toLowerCase().includes(normalized) ||
      client.company.toLowerCase().includes(normalized)

    const matchesStatus = status === 'all' || client.status === status

    return matchesQuery && matchesStatus
  })
}
