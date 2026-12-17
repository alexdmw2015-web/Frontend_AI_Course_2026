import type { Client, ClientActivity, UpdateClientPayload } from '../types/client'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) {
    const message = await getErrorMessage(response)
    throw new Error(message)
  }

  return response.json() as Promise<T>
}

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string; message?: string }
    return body.error ?? body.message ?? `Request failed with status ${response.status}`
  } catch {
    return `Request failed with status ${response.status}`
  }
}

export async function getClients(): Promise<Client[]> {
  return request<Client[]>('/clients')
}

export async function getClientById(id: string): Promise<Client> {
  return request<Client>(`/clients/${id}`)
}

export async function updateClient(id: string, payload: UpdateClientPayload): Promise<Client> {
  return request<Client>(`/clients/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function setClientFavorite(id: string, isFavorite: boolean): Promise<Client> {
  return request<Client>(`/clients/${id}/favorite`, {
    method: 'PATCH',
    body: JSON.stringify({ isFavorite }),
  })
}

export async function getClientActivities(clientId: string): Promise<ClientActivity[]> {
  return request<ClientActivity[]>(`/clients/${clientId}/activities`)
}

export function resetClientsDb(): void {
  // Test suites can provide an in-memory HTTP mock resetter without affecting production.
  globalThis.dispatchEvent(new Event('client-crm:reset-api-mock'))
}
