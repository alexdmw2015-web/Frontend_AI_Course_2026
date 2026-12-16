import { render, type RenderOptions } from '@testing-library/react'
import { MemoryRouter, Route, Routes, type MemoryRouterProps } from 'react-router-dom'
import type { ReactElement } from 'react'
import { PropertyDetailPage } from '../pages/PropertyDetailPage'

interface RenderWithRouterOptions extends Omit<RenderOptions, 'wrapper'> {
  routerProps?: MemoryRouterProps
}

export function renderWithRouter(ui: ReactElement, options: RenderWithRouterOptions = {}) {
  const { routerProps, ...renderOptions } = options

  function Wrapper({ children }: { children: React.ReactNode }) {
    return <MemoryRouter {...routerProps}>{children}</MemoryRouter>
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions })
}

export function renderPropertyDetailPage(
  id: string,
  options: Omit<RenderWithRouterOptions, 'routerProps'> = {},
) {
  return renderWithRouter(
    <Routes>
      <Route path="/properties/:id" element={<PropertyDetailPage />} />
    </Routes>,
    {
      ...options,
      routerProps: { initialEntries: [`/properties/${id}`] },
    },
  )
}
