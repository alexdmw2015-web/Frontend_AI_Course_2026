import { useState } from 'react'
import { IconCalendarClock, IconMail, IconStar, IconUserCircle } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { useClientsStore } from '../../store/clientsStore'
import type { Client } from '../../types/client'
import { StatusBadge } from '../StatusBadge/StatusBadge'
import { formatCurrency, formatDate } from '../../utils/formatDate'
import styles from './ClientCard.module.css'

interface Props {
  client: Client
}

export function ClientCard({ client }: Props) {
  const setClientFavorite = useClientsStore((state) => state.setClientFavorite)
  const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false)
  const [favoriteError, setFavoriteError] = useState<string | null>(null)

  const handleToggleFavorite = async () => {
    setFavoriteError(null)
    setIsUpdatingFavorite(true)

    try {
      await setClientFavorite(client.id, !client.isFavorite)
    } catch (error) {
      setFavoriteError(error instanceof Error ? error.message : 'Failed to update favorite')
    } finally {
      setIsUpdatingFavorite(false)
    }
  }

  return (
    <article className={styles.card}>
      <Link to={`/clients/${client.id}`} className={styles.cardLink}>
        <div className={styles.header}>
          <div>
            <div className={styles.name}>{client.name}</div>
            <div className={styles.company}>{client.company}</div>
          </div>
          <StatusBadge status={client.status} />
        </div>

        <hr className={styles.divider} />

        <div className={styles.meta}>
          <div className={styles.metaRow}>
            <IconMail className={styles.metaIcon} size={15} stroke={1.8} aria-hidden="true" />
            <span className={styles.metaValue}>{client.email}</span>
          </div>
          <div className={styles.metaRow}>
            <IconUserCircle className={styles.metaIcon} size={15} stroke={1.8} aria-hidden="true" />
            <span className={styles.metaValue}>{client.accountOwner}</span>
          </div>
        </div>

        <div className={styles.lastContact}>
          <IconCalendarClock size={14} stroke={1.8} aria-hidden="true" />
          <span>Last contact: {formatDate(client.lastContactAt)}</span>
        </div>
        <div className={styles.value}>{formatCurrency(client.value)}</div>
      </Link>
      <button
        type="button"
        className={`${styles.favoriteButton} ${client.isFavorite ? styles.favoriteButtonActive : ''}`}
        aria-label={`${client.isFavorite ? 'Remove' : 'Add'} ${client.name} ${client.isFavorite ? 'from' : 'to'} favorites`}
        aria-pressed={client.isFavorite}
        disabled={isUpdatingFavorite}
        onClick={handleToggleFavorite}
      >
        <IconStar size={17} stroke={1.8} fill={client.isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
      {favoriteError && (
        <p className={styles.favoriteError} role="alert">
          {favoriteError}
        </p>
      )}
    </article>
  )
}
