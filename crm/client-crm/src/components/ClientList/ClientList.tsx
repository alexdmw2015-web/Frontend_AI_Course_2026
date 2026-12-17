import type { Client } from '../../types/client'
import { ClientCard } from '../ClientCard/ClientCard'
import { EmptyState } from '../EmptyState/EmptyState'
import { LoadingState } from '../LoadingState/LoadingState'
import styles from './ClientList.module.css'

interface Props {
  clients: Client[]
  isLoading: boolean
  error: string | null
}

export function ClientList({ clients, isLoading, error }: Props) {
  if (isLoading) {
    return <LoadingState />
  }

  if (error) {
    return <p className={styles.error}>Error: {error}</p>
  }

  if (clients.length === 0) {
    return <EmptyState />
  }

  return (
    <div className={styles.grid}>
      {clients.map((client) => (
        <ClientCard key={client.id} client={client} />
      ))}
    </div>
  )
}
