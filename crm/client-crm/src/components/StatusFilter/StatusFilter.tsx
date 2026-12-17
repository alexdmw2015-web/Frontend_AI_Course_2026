import type { ClientStatus } from '../../types/client'
import styles from './StatusFilter.module.css'

type FilterValue = ClientStatus | 'all'

interface Props {
  value: FilterValue
  onChange: (value: FilterValue) => void
}

const FILTERS: { label: string; value: FilterValue }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Lead', value: 'lead' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Archived', value: 'archived' },
]

export function StatusFilter({ value, onChange }: Props) {
  return (
    <div className={styles.group} role="group" aria-label="Filter by status">
      {FILTERS.map((filter) => (
        <button
          key={filter.value}
          type="button"
          className={[styles.button, value === filter.value ? styles.selected : ''].join(' ').trim()}
          onClick={() => onChange(filter.value)}
          aria-pressed={value === filter.value}
        >
          {filter.label}
        </button>
      ))}
    </div>
  )
}
