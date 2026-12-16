import { Link } from 'react-router-dom'
import { StatCard } from '../components/dashboard/StatCard'
import { PropertyGrid } from '../components/properties/PropertyGrid'
import { ErrorState } from '../components/ui/ErrorState'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { PageHeader } from '../components/ui/PageHeader'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { useProperties } from '../hooks/useProperties'
import { formatCurrency } from '../utils/formatCurrency'

export function DashboardPage() {
  const { stats, loading: statsLoading, error: statsError, refetch: refetchStats } = useDashboardStats()
  const { properties, loading: propertiesLoading, error: propertiesError, refetch: refetchProperties } =
    useProperties({})

  const loading = statsLoading || propertiesLoading
  const error = statsError || propertiesError

  const recentProperties = [...properties]
    .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
    .slice(0, 6)

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          refetchStats()
          refetchProperties()
        }}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of your property portfolio and rental performance."
      />

      {stats && (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Properties"
            value={stats.totalProperties}
            sublabel={`${stats.recentlyUpdatedCount} updated this week`}
            accent="indigo"
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75" />
              </svg>
            }
          />
          <StatCard
            label="Available"
            value={stats.availableCount}
            sublabel={`${stats.pendingCount} pending applications`}
            accent="emerald"
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            label="Rented"
            value={stats.rentedCount}
            sublabel={`${formatCurrency(stats.totalMonthlyRevenue)}/mo revenue`}
            accent="blue"
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            }
          />
          <StatCard
            label="Avg. Monthly Rent"
            value={formatCurrency(stats.averagePrice)}
            sublabel={`${stats.maintenanceCount} in maintenance`}
            accent="amber"
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
        </div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Recently Updated</h2>
        <Link to="/properties" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
          View all properties
        </Link>
      </div>

      <PropertyGrid properties={recentProperties} />
    </div>
  )
}
