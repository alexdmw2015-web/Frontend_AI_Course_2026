import { IconFolderOff } from '@tabler/icons-react'
import styles from './EmptyState.module.css'

interface Props {
  title?: string
  description?: string
}

export function EmptyState({
  title = 'No clients found',
  description = 'Try adjusting your search or filter.',
}: Props) {
  return (
    <div className={styles.container}>
      <IconFolderOff className={styles.icon} size={42} stroke={1.6} aria-hidden="true" />
      <p className={styles.title}>{title}</p>
      <p className={styles.description}>{description}</p>
    </div>
  )
}
