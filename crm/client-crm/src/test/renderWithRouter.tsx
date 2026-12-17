import { render, type RenderResult } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'

interface Options {
  initialPath?: string
  path?: string
}

export function renderWithRouter(
  ui: ReactNode,
  { initialPath = '/', path = '/' }: Options = {},
): RenderResult {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path={path} element={ui} />
      </Routes>
    </MemoryRouter>,
  )
}
