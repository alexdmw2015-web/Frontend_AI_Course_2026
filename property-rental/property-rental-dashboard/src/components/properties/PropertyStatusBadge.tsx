import type { PropertyStatus } from '../../types/property'
import { STATUS_COLORS, STATUS_LABELS } from '../../utils/constants'
import { cn } from '../../utils/cn'

interface PropertyStatusBadgeProps {
  status: PropertyStatus
  className?: string
}

export function PropertyStatusBadge({ status, className }: PropertyStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        STATUS_COLORS[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
