import { ApiError } from '../types/api'
import { apiClient } from './apiClient'
import { createApiError, createApiResponse } from '../test/fixtures'

describe('apiClient', () => {
  it('returns parsed data from successful responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createApiResponse({ id: 'prop-001', title: 'Test' })),
    )

    const result = await apiClient.get<{ id: string; title: string }>('/properties/prop-001')

    expect(result).toEqual({ id: 'prop-001', title: 'Test' })
    expect(fetch).toHaveBeenCalledWith('/api/properties/prop-001', {
      headers: { 'Content-Type': 'application/json' },
    })
  })

  it('throws ApiError with message from error envelope', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createApiError(404, 'Property not found', 'NOT_FOUND')),
    )

    await expect(apiClient.get('/properties/missing')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Property not found',
      code: 'NOT_FOUND',
    } satisfies Partial<ApiError>)
  })

  it('sends PATCH requests with JSON body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createApiResponse({ status: 'rented' })),
    )

    await apiClient.patch('/properties/prop-001/status', { status: 'rented' })

    expect(fetch).toHaveBeenCalledWith('/api/properties/prop-001/status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'rented' }),
    })
  })

  it('sends POST requests with JSON body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createApiResponse({ id: 'note-1', text: 'Hello' })),
    )

    await apiClient.post('/properties/prop-001/notes', { text: 'Hello' })

    expect(fetch).toHaveBeenCalledWith('/api/properties/prop-001/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello' }),
    })
  })

  it('sends DELETE requests', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createApiResponse({ id: 'note-1' })),
    )

    await apiClient.delete('/properties/prop-001/notes/note-1')

    expect(fetch).toHaveBeenCalledWith('/api/properties/prop-001/notes/note-1', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    })
  })
})
