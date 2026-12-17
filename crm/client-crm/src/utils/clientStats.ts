import type { Client } from '../types/client'

export interface ClientStats {
  totalClients: number
  activeClients: number
  openLeads: number
  portfolioValue: number
  upcomingFollowUps: number
}

export function getClientStats(clients: Client[]): ClientStats {
  const now = new Date('2024-05-14T00:00:00Z').getTime()
  const nextThirtyDays = now + 30 * 24 * 60 * 60 * 1000

  return clients.reduce<ClientStats>(
    (stats, client) => {
      const followUpTime = client.nextFollowUpAt
        ? new Date(client.nextFollowUpAt).getTime()
        : null

      return {
        totalClients: stats.totalClients + 1,
        activeClients: stats.activeClients + (client.status === 'active' ? 1 : 0),
        openLeads: stats.openLeads + (client.status === 'lead' ? 1 : 0),
        portfolioValue: stats.portfolioValue + client.value,
        upcomingFollowUps:
          stats.upcomingFollowUps +
          (followUpTime && followUpTime >= now && followUpTime <= nextThirtyDays ? 1 : 0),
      }
    },
    {
      totalClients: 0,
      activeClients: 0,
      openLeads: 0,
      portfolioValue: 0,
      upcomingFollowUps: 0,
    },
  )
}

export function getUpcomingFollowUps(clients: Client[], limit = 4): Client[] {
  const now = new Date('2024-05-14T00:00:00Z').getTime()

  return clients
    .filter((client) => {
      if (!client.nextFollowUpAt) return false
      return new Date(client.nextFollowUpAt).getTime() >= now
    })
    .sort(
      (a, b) =>
        new Date(a.nextFollowUpAt ?? '').getTime() -
        new Date(b.nextFollowUpAt ?? '').getTime(),
    )
    .slice(0, limit)
}
