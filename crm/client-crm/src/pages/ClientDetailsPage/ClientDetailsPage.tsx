import {
  IconArrowLeft,
  IconBuilding,
  IconCalendarClock,
  IconEdit,
  IconMail,
  IconPhone,
  IconUserCircle,
} from '@tabler/icons-react'
import { Link, useParams } from 'react-router-dom'
import { useClient } from '../../hooks/useClient'
import { ClientPageSkeleton } from '../../components/ClientPageSkeleton/ClientPageSkeleton'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import { ActivityTimeline } from '../../components/ActivityTimeline/ActivityTimeline'
import { formatCurrency, formatDate } from '../../utils/formatDate'
import styles from './ClientDetailsPage.module.css'

export function ClientDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { client, activities, isLoading, error } = useClient(id)

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.backLink}>
        <IconArrowLeft size={16} stroke={1.8} aria-hidden="true" />
        Back to clients
      </Link>

      {isLoading && <ClientPageSkeleton variant="details" />}

      {error && (
        <p className={styles.errorMessage} role="alert">
          {error.includes('not found') ? 'Client not found.' : `Error: ${error}`}
        </p>
      )}

      {client && (
        <div className={styles.card}>
          <div className={styles.nameRow}>
            <div>
              <h1 className={styles.name}>{client.name}</h1>
              <p className={styles.company}>{client.company}</p>
            </div>
            <div className={styles.headerActions}>
              <StatusBadge status={client.status} />
              <Link to={`/clients/${client.id}/edit`} className={styles.editLink}>
                <IconEdit size={16} stroke={1.8} aria-hidden="true" />
                Edit client
              </Link>
            </div>
          </div>

          <hr className={styles.divider} />

          <dl className={styles.fieldList}>
            <div className={styles.field}>
              <dt className={styles.fieldLabel}>Email</dt>
              <dd className={styles.fieldValue}>
                <IconMail size={16} stroke={1.8} aria-hidden="true" />
                <a href={`mailto:${client.email}`}>{client.email}</a>
              </dd>
            </div>
            <div className={styles.field}>
              <dt className={styles.fieldLabel}>Phone</dt>
              <dd className={styles.fieldValue}>
                <IconPhone size={16} stroke={1.8} aria-hidden="true" />
                {client.phone}
              </dd>
            </div>
            <div className={styles.field}>
              <dt className={styles.fieldLabel}>Company</dt>
              <dd className={styles.fieldValue}>
                <IconBuilding size={16} stroke={1.8} aria-hidden="true" />
                {client.company}
              </dd>
            </div>
            <div className={styles.field}>
              <dt className={styles.fieldLabel}>Owner</dt>
              <dd className={styles.fieldValue}>
                <IconUserCircle size={16} stroke={1.8} aria-hidden="true" />
                {client.accountOwner}
              </dd>
            </div>
            <div className={styles.field}>
              <dt className={styles.fieldLabel}>Industry</dt>
              <dd className={styles.fieldValue}>{client.industry}</dd>
            </div>
            <div className={styles.field}>
              <dt className={styles.fieldLabel}>Value</dt>
              <dd className={styles.fieldValue}>{formatCurrency(client.value)}</dd>
            </div>
            <div className={styles.field}>
              <dt className={styles.fieldLabel}>Last contact</dt>
              <dd className={styles.fieldValue}>
                <IconCalendarClock size={16} stroke={1.8} aria-hidden="true" />
                {formatDate(client.lastContactAt)}
              </dd>
            </div>
            {client.nextFollowUpAt && (
              <div className={styles.field}>
                <dt className={styles.fieldLabel}>Next follow-up</dt>
                <dd className={styles.fieldValue}>{formatDate(client.nextFollowUpAt)}</dd>
              </div>
            )}
            <div className={styles.field}>
              <dt className={styles.fieldLabel}>Status</dt>
              <dd className={styles.fieldValue}>{client.status}</dd>
            </div>

            {client.notes && (
              <div className={styles.field}>
                <dt className={styles.fieldLabel}>Notes</dt>
                <dd className={[styles.fieldValue, styles.notes].join(' ')}>
                  {client.notes}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {client && <ActivityTimeline activities={activities} />}
    </div>
  )
}
