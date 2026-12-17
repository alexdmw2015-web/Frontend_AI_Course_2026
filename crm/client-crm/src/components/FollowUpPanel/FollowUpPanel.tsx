import { IconCalendarEvent, IconChevronRight } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import type { Client } from '../../types/client'
import { getUpcomingFollowUps } from '../../utils/clientStats'
import { formatDate } from '../../utils/formatDate'
import styles from './FollowUpPanel.module.css'

interface Props {
  clients: Client[]
}

export function FollowUpPanel({ clients }: Props) {
  const followUps = getUpcomingFollowUps(clients)

  if (followUps.length === 0) {
    return null
  }

  return (
    <section className={styles.panel} aria-labelledby="follow-up-title">
      <div className={styles.header}>
        <div>
          <h2 id="follow-up-title" className={styles.title}>
            Upcoming follow-ups
          </h2>
          <p className={styles.subtitle}>Next actions across open accounts</p>
        </div>
        <IconCalendarEvent size={22} stroke={1.8} aria-hidden="true" />
      </div>

      <div className={styles.list}>
        {followUps.map((client) => (
          <Link key={client.id} to={`/clients/${client.id}`} className={styles.item}>
            <div>
              <p className={styles.clientName}>{client.name}</p>
              <p className={styles.meta}>
                {client.company} · {client.nextFollowUpAt ? formatDate(client.nextFollowUpAt) : ''}
              </p>
            </div>
            <IconChevronRight size={18} stroke={1.8} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  )
}
