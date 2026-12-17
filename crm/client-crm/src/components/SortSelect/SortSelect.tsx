import type { SortOption } from '../../types/client'
import styles from './SortSelect.module.css'

interface Props {
  value: SortOption
  onChange: (value: SortOption) => void
}

export function SortSelect({ value, onChange }: Props) {
  return (
    <div className={styles.wrapper}>
      <label htmlFor="sort-select" className={styles.label}>
        Sort by:
      </label>
      <select
        id="sort-select"
        className={styles.select}
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
      >
        <option value="lastContactDesc">Newest contact first</option>
        <option value="lastContactAsc">Oldest contact first</option>
      </select>
    </div>
  )
}
