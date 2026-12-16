import type { PropertyType } from '../../types/property'
import { TYPE_COLORS, TYPE_LABELS } from '../../utils/constants'
import { cn } from '../../utils/cn'

interface PropertyTypeBadgeProps {
  type: PropertyType
  className?: string
}

export function PropertyTypeBadge({ type, className }: PropertyTypeBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        TYPE_COLORS[type],
        className,
      )}
    >
      {TYPE_LABELS[type]}
    </span>
  )
}
