import { Card } from '../ui/Card'
import { cn } from '../../utils/cn'

interface StatCardProps {
  label: string
  value: string | number
  sublabel?: string
  icon: React.ReactNode
  accent?: 'indigo' | 'emerald' | 'blue' | 'amber'
}

const accentStyles = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  blue: 'bg-blue-50 text-blue-600',
  amber: 'bg-amber-50 text-amber-600',
}

export function StatCard({ label, value, sublabel, icon, accent = 'indigo' }: StatCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
          {sublabel && <p className="mt-1 text-xs text-slate-400">{sublabel}</p>}
        </div>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', accentStyles[accent])}>
          {icon}
        </div>
      </div>
    </Card>
  )
}
