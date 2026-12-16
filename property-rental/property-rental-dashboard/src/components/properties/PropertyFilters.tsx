import type { PropertyFilters, PropertyStatus, PropertyType } from '../../types/property'
import {
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  STATUS_LABELS,
  TYPE_LABELS,
} from '../../utils/constants'
import { SearchInput } from '../ui/SearchInput'
import { Select } from '../ui/Select'

interface PropertyFiltersBarProps {
  filters: PropertyFilters
  onSearchChange: (value: string) => void
  onStatusChange: (value: PropertyStatus | '') => void
  onTypeChange: (value: PropertyType | '') => void
  onClear: () => void
}

export function PropertyFiltersBar({
  filters,
  onSearchChange,
  onStatusChange,
  onTypeChange,
  onClear,
}: PropertyFiltersBarProps) {
  const hasFilters = Boolean(filters.search || filters.status || filters.propertyType)

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <SearchInput
            label="Search"
            placeholder="Search by title, address, or owner..."
            value={filters.search ?? ''}
            onChange={(e) => onSearchChange(e.target.value)}
            onClear={() => onSearchChange('')}
          />
        </div>
        <Select
          label="Status"
          value={filters.status ?? ''}
          onChange={(e) => onStatusChange(e.target.value as PropertyStatus | '')}
          options={[
            { value: '', label: 'All statuses' },
            ...PROPERTY_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
          ]}
        />
        <Select
          label="Property type"
          value={filters.propertyType ?? ''}
          onChange={(e) => onTypeChange(e.target.value as PropertyType | '')}
          options={[
            { value: '', label: 'All types' },
            ...PROPERTY_TYPES.map((t) => ({ value: t, label: TYPE_LABELS[t] })),
          ]}
        />
      </div>
      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          Clear all filters
        </button>
      )}
    </div>
  )
}
