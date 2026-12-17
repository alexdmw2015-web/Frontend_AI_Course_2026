import styles from './LoadingState.module.css'

export function LoadingState() {
  return (
    <div className={styles.container} aria-label="Loading clients">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className={styles.skeleton}>
          <div className={styles.skeletonHeader} />
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonLineShort} />
        </div>
      ))}
    </div>
  )
}
