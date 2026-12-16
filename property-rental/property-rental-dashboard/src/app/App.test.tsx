import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppRoutes } from './routes'
import { renderWithRouter } from '../test/render'
import { installFetchMock } from '../test/mock-api'

describe('App integration', () => {
  beforeEach(() => {
    installFetchMock()
  })

  it('renders dashboard as the default route', async () => {
    renderWithRouter(<AppRoutes />)

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByText('RentFlow')).toBeInTheDocument()
    expect(screen.queryByText('Settings')).not.toBeInTheDocument()
  })

  it('navigates from dashboard to properties list', async () => {
    const user = userEvent.setup()

    renderWithRouter(<AppRoutes />)
    await screen.findByRole('heading', { name: 'Dashboard' })

    await user.click(screen.getByRole('link', { name: 'Properties' }))

    expect(await screen.findByRole('heading', { name: 'Properties' })).toBeInTheDocument()
    expect(await screen.findByText('Showing 3 properties')).toBeInTheDocument()
  })

  it('navigates from properties list to property detail', async () => {
    const user = userEvent.setup()

    renderWithRouter(<AppRoutes />, { routerProps: { initialEntries: ['/properties'] } })
    await screen.findByText('Riverside Loft')

    await user.click(screen.getByRole('link', { name: /riverside loft/i }))

    expect(await screen.findByRole('heading', { name: 'Riverside Loft', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to properties/i })).toBeInTheDocument()
  })

  it('highlights active sidebar navigation item', async () => {
    const user = userEvent.setup()

    renderWithRouter(<AppRoutes />)
    await screen.findByRole('heading', { name: 'Dashboard' })

    const dashboardLink = screen.getByRole('link', { name: 'Dashboard' })
    const propertiesLink = screen.getByRole('link', { name: 'Properties' })

    expect(dashboardLink.className).toContain('text-indigo-700')
    expect(propertiesLink.className).not.toContain('text-indigo-700')

    await user.click(propertiesLink)

    await waitFor(() => {
      expect(propertiesLink.className).toContain('text-indigo-700')
    })
  })
})
