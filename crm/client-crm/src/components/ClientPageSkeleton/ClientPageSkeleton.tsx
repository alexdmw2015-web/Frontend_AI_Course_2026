import styles from './ClientPageSkeleton.module.css'

interface Props {
  variant: 'details' | 'edit'
}

function SkeletonBlock({ className }: { className: string }) {
  return <div className={[styles.block, styles.skeleton, className].join(' ')} />
}

function DetailsSkeleton() {
  return (
    <>
      <div className={styles.detailsCard}>
        <div className={styles.detailsHeader}>
          <div>
            <SkeletonBlock className={styles.detailsTitle} />
            <SkeletonBlock className={styles.detailsSubtitle} />
          </div>
          <div className={styles.detailsActions}>
            <SkeletonBlock className={styles.detailsBadge} />
            <SkeletonBlock className={styles.detailsButton} />
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.fieldList}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={styles.fieldRow}>
              <SkeletonBlock className={styles.fieldLabel} />
              <SkeletonBlock className={styles.fieldValue} />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.timeline}>
        <SkeletonBlock className={styles.timelineTitle} />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.timelineItem}>
            <SkeletonBlock className={styles.timelineIcon} />
            <div>
              <SkeletonBlock className={styles.timelineLine} />
              <SkeletonBlock className={styles.timelineLineShort} />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function EditSkeleton() {
  return (
    <div className={styles.editForm}>
      <div className={styles.section}>
        <SkeletonBlock className={styles.sectionTitle} />
        <div className={styles.grid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.formField}>
              <SkeletonBlock className={styles.formLabel} />
              <SkeletonBlock className={styles.formInput} />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <SkeletonBlock className={styles.sectionTitle} />
        <div className={styles.grid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.formField}>
              <SkeletonBlock className={styles.formLabel} />
              <SkeletonBlock className={styles.formInput} />
            </div>
          ))}
          <div className={[styles.formField, styles.fullWidth].join(' ')}>
            <SkeletonBlock className={styles.formLabel} />
            <SkeletonBlock className={styles.formInput} />
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <SkeletonBlock className={styles.sectionTitle} />
        <div className={styles.formField}>
          <SkeletonBlock className={styles.formLabel} />
          <SkeletonBlock className={styles.formTextarea} />
        </div>
      </div>

      <div className={styles.actions}>
        <SkeletonBlock className={styles.actionButton} />
        <SkeletonBlock className={styles.actionButton} />
      </div>
    </div>
  )
}

export function ClientPageSkeleton({ variant }: Props) {
  return (
    <div aria-label="Loading client" aria-busy="true">
      {variant === 'details' ? <DetailsSkeleton /> : <EditSkeleton />}
    </div>
  )
}
