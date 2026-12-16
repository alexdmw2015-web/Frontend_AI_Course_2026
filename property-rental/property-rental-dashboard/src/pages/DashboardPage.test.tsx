import { screen } from '@testing-library/react'
import { DashboardPage } from './DashboardPage'
import { renderWithRouter } from '../test/render'
import { installFetchMock } from '../test/mock-api'

describe('DashboardPage', () => {
  beforeEach(() => {
    installFetchMock()
  })

  it('shows loading state while fetching data', () => {
    renderWithRouter(<DashboardPage />)
    expect(screen.getByRole('status', { name: /loading dashboard/i })).toBeInTheDocument()
  })

  it('renders dashboard stats and recently updated properties', async () => {
    renderWithRouter(<DashboardPage />)

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByText('Total Properties')).toBeInTheDocument()
    expect(screen.getByText('24')).toBeInTheDocument()
    expect(screen.getAllByText('Available').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Rented').length).toBeGreaterThan(0)
    expect(screen.getByText('Avg. Monthly Rent')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Recently Updated' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View all properties' })).toHaveAttribute('href', '/properties')
    expect(screen.getByText('Parkview Residence')).toBeInTheDocument()
    expect(screen.getByText('Riverside Loft')).toBeInTheDocument()
  })

  it('sorts recently updated properties by lastUpdated descending', async () => {
    renderWithRouter(<DashboardPage />)

    await screen.findByText('Parkview Residence')

    const titles = screen.getAllByRole('heading', { level: 3 }).map((el) => el.textContent)
    expect(titles[0]).toBe('Parkview Residence')
  })

  it('shows error state when stats request fails', async () => {
    installFetchMock((url) => {
      if (url.includes('/api/stats')) {
        return Promise.resolve({
          ok: false,
          status: 500,
          json: async () => ({ error: { message: 'Server unavailable', code: 'INTERNAL_ERROR' } }),
        } as Response)
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({ data: [] }),
      } as Response)
    })

    renderWithRouter(<DashboardPage />)

    expect(await screen.findByText('Server unavailable')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
