import {
  IconCalendarStats,
  IconChartBar,
  IconCurrencyDollar,
  IconTargetArrow,
  IconUsers,
} from '@tabler/icons-react'
import type { Client } from '../../types/client'
import { getClientStats } from '../../utils/clientStats'
import { formatCurrency } from '../../utils/formatDate'
import styles from './DashboardSummary.module.css'

interface Props {
  clients: Client[]
}

export function DashboardSummary({ clients }: Props) {
  const stats = getClientStats(clients)

  const cards = [
    {
      label: 'Total clients',
      value: stats.totalClients.toString(),
      icon: IconUsers,
    },
    {
      label: 'Active clients',
      value: stats.activeClients.toString(),
      icon: IconChartBar,
    },
    {
      label: 'Open leads',
      value: stats.openLeads.toString(),
      icon: IconTargetArrow,
    },
    {
      label: 'Portfolio value',
      value: formatCurrency(stats.portfolioValue),
      icon: IconCurrencyDollar,
    },
    {
      label: 'Follow-ups',
      value: stats.upcomingFollowUps.toString(),
      icon: IconCalendarStats,
    },
  ]

  return (
    <section className={styles.grid} aria-label="Client dashboard summary">
      {cards.map((card) => {
        const Icon = card.icon

        return (
          <article key={card.label} className={styles.card}>
            <div className={styles.iconWrap}>
              <Icon size={22} stroke={1.8} aria-hidden="true" />
            </div>
            <div>
              <p className={styles.value}>{card.value}</p>
              <p className={styles.label}>{card.label}</p>
            </div>
          </article>
        )
      })}
    </section>
  )
}
