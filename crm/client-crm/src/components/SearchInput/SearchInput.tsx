import { IconSearch } from '@tabler/icons-react'
import styles from './SearchInput.module.css'

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchInput({ value, onChange, placeholder = 'Search by name or company…' }: Props) {
  return (
    <div className={styles.wrapper}>
      <IconSearch className={styles.icon} size={16} stroke={1.8} aria-hidden="true" />
      <input
        type="search"
        className={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search clients"
      />
    </div>
  )
}
