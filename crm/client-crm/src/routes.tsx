import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout/Layout'
import { ClientsPage } from './pages/ClientsPage/ClientsPage'
import { ClientDetailsPage } from './pages/ClientDetailsPage/ClientDetailsPage'
import { ClientEditPage } from './pages/ClientEditPage/ClientEditPage'
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <ClientsPage /> },
      { path: 'clients/:id', element: <ClientDetailsPage /> },
      { path: 'clients/:id/edit', element: <ClientEditPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
