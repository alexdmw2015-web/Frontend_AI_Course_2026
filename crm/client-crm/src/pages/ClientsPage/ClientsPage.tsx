import { useClientsList } from '../../hooks/useClientsList'
import { ClientList } from '../../components/ClientList/ClientList'
import { SearchInput } from '../../components/SearchInput/SearchInput'
import { StatusFilter } from '../../components/StatusFilter/StatusFilter'
import { SortSelect } from '../../components/SortSelect/SortSelect'
import { DashboardSummary } from '../../components/DashboardSummary/DashboardSummary'
import { FollowUpPanel } from '../../components/FollowUpPanel/FollowUpPanel'
import styles from './ClientsPage.module.css'

export function ClientsPage() {
  const {
    clients,
    favoriteClients,
    allClients,
    isLoading,
    error,
    searchQuery,
    statusFilter,
    sortBy,
    setSearchQuery,
    setStatusFilter,
    setSortBy,
  } = useClientsList()

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Clients</h1>
        <div className={styles.controls}>
          <div className={styles.searchWrapper}>
            <SearchInput value={searchQuery} onChange={setSearchQuery} />
          </div>
          <div className={styles.filterWrapper}>
            <StatusFilter value={statusFilter} onChange={setStatusFilter} />
          </div>
          <div className={styles.sortWrapper}>
            <SortSelect value={sortBy} onChange={setSortBy} />
          </div>
        </div>
      </div>

      {!isLoading && !error && (
        <>
          <DashboardSummary clients={allClients} />
          <FollowUpPanel clients={clients} />
        </>
      )}

      {!isLoading && !error && favoriteClients.length > 0 && (
        <section className={styles.favoriteSection} aria-labelledby="favorite-clients-title">
          <h2 id="favorite-clients-title" className={styles.favoriteTitle}>
            Favorite Clients
          </h2>
          <ClientList clients={favoriteClients} isLoading={false} error={null} />
        </section>
      )}

      {!isLoading && !error && (
        <p className={styles.resultsCount}>
          {clients.length} {clients.length === 1 ? 'client' : 'clients'}
        </p>
      )}

      <ClientList clients={clients} isLoading={isLoading} error={error} />
    </div>
  )
}
