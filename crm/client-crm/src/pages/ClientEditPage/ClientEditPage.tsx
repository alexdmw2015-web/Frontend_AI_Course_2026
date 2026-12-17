import { IconArrowLeft } from '@tabler/icons-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ClientForm } from '../../components/ClientForm/ClientForm'
import { ClientPageSkeleton } from '../../components/ClientPageSkeleton/ClientPageSkeleton'
import { useClient } from '../../hooks/useClient'
import { useClientsStore } from '../../store/clientsStore'
import type { UpdateClientPayload } from '../../types/client'
import styles from './ClientEditPage.module.css'

export function ClientEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { client, isLoading, error } = useClient(id)
  const { isSaving, saveError, updateClient } = useClientsStore()

  const handleSubmit = async (payload: UpdateClientPayload) => {
    if (!id) return

    await updateClient(id, payload)
    navigate(`/clients/${id}`)
  }

  const handleCancel = () => {
    navigate(id ? `/clients/${id}` : '/')
  }

  return (
    <div className={styles.page}>
      <Link to={id ? `/clients/${id}` : '/'} className={styles.backLink}>
        <IconArrowLeft size={16} stroke={1.8} aria-hidden="true" />
        Back to client
      </Link>

      <header className={styles.header}>
        <p className={styles.eyebrow}>Client profile</p>
        <h1 className={styles.title}>Edit client</h1>
        {client && <p className={styles.subtitle}>Update details for {client.name}</p>}
      </header>

      {isLoading && <ClientPageSkeleton variant="edit" />}

      {error && (
        <p className={styles.errorMessage} role="alert">
          {error.includes('not found') ? 'Client not found.' : `Error: ${error}`}
        </p>
      )}

      {saveError && (
        <p className={styles.errorMessage} role="alert">
          Error: {saveError}
        </p>
      )}

      {client && (
        <ClientForm
          client={client}
          isSaving={isSaving}
          onCancel={handleCancel}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}
