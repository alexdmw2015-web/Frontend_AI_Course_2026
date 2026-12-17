import { IconArrowLeft } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.description}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className={styles.homeLink}>
        <IconArrowLeft size={16} stroke={1.8} aria-hidden="true" />
        Go to Clients
      </Link>
    </div>
  )
}
