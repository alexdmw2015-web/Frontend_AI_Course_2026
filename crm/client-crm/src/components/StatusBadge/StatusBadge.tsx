import type { ClientStatus } from '../../types/client'
import styles from './StatusBadge.module.css'

interface Props {
  status: ClientStatus
}

const STATUS_LABELS: Record<ClientStatus, string> = {
  lead: 'Lead',
  active: 'Active',
  inactive: 'Inactive',
  archived: 'Archived',
}

export function StatusBadge({ status }: Props) {
  return (
    <span className={[styles.badge, styles[status]].join(' ')}>
      {STATUS_LABELS[status]}
    </span>
  )
}
