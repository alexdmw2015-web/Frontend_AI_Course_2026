import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useClientsStore } from '../../store/clientsStore';
import { MOCK_CLIENTS } from '../../test/mockData';
import { renderWithRouter } from '../../test/renderWithRouter';
import { ClientDetailsPage } from '../ClientDetailsPage/ClientDetailsPage';
import { ClientsPage } from './ClientsPage';

const ACTIVE_CLIENTS = MOCK_CLIENTS.filter((c) => c.status === 'active');

function resetStore() {
	useClientsStore.setState({
		clients: [],
		isLoading: false,
		error: null,
		isSaving: false,
		saveError: null,
		searchQuery: '',
		statusFilter: 'all',
		sortBy: 'lastContactDesc'
	});
}

describe('ClientsPage', () => {
	beforeEach(resetStore);

	it('renders the page heading', () => {
		renderWithRouter(<ClientsPage />);
		expect(screen.getByRole('heading', { name: /clients/i })).toBeInTheDocument();
	});

	it('displays client cards after data loads', async () => {
		renderWithRouter(<ClientsPage />);

		const firstClient = MOCK_CLIENTS[0];
		const matches = await screen.findAllByText(firstClient.name);
		expect(matches.length).toBeGreaterThan(0);
	});

	it('shows all mock clients once loaded', async () => {
		renderWithRouter(<ClientsPage />);

		await waitFor(() => {
			expect(screen.queryByLabelText(/loading/i)).not.toBeInTheDocument();
		});

		for (const client of MOCK_CLIENTS) {
			expect(screen.getAllByText(client.name).length).toBeGreaterThan(0);
		}
	});

	it('renders dashboard summary and upcoming follow-ups', async () => {
		renderWithRouter(<ClientsPage />);

		await screen.findAllByText(MOCK_CLIENTS[0].name);

		expect(screen.getByLabelText(/client dashboard summary/i)).toBeInTheDocument();
		expect(screen.getByText(/portfolio value/i)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /upcoming follow-ups/i })).toBeInTheDocument();
	});

	it('shows favorite clients and updates the favorite without navigating', async () => {
		renderWithRouter(<ClientsPage />);

		await screen.findAllByText(MOCK_CLIENTS[0].name);

		const favoriteSection = screen.getByRole('region', { name: /favorite clients/i });
		expect(within(favoriteSection).getByText(MOCK_CLIENTS[0].name)).toBeInTheDocument();
		expect(within(favoriteSection).queryByText(MOCK_CLIENTS[1].name)).not.toBeInTheDocument();

		await userEvent.click(
			screen.getAllByRole('button', { name: `Remove ${MOCK_CLIENTS[0].name} from favorites` })[0],
		);

		expect(
			await screen.findByRole('button', { name: `Add ${MOCK_CLIENTS[0].name} to favorites` }),
		).toBeInTheDocument();
		expect(screen.queryByRole('region', { name: /favorite clients/i })).not.toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /^clients$/i })).toBeInTheDocument();
	});

	it('places favorites before other clients in the main list', async () => {
		renderWithRouter(<ClientsPage />);

		await screen.findAllByText(MOCK_CLIENTS[0].name);

		const cardLinks = Array.from(document.querySelectorAll('article a[href^="/clients/"]'));
		expect(cardLinks.slice(0, 3).map((link) => link.getAttribute('href'))).toEqual([
			`/clients/${MOCK_CLIENTS[0].id}`,
			`/clients/${MOCK_CLIENTS[0].id}`,
			`/clients/${MOCK_CLIENTS[9].id}`,
		]);
	});

	it('keeps favorite state after loading clients again', async () => {
		const { unmount } = renderWithRouter(<ClientsPage />);
		await screen.findAllByText(MOCK_CLIENTS[1].name);

		await userEvent.click(
			screen.getAllByRole('button', { name: `Add ${MOCK_CLIENTS[1].name} to favorites` })[0],
		);
		expect(
			await screen.findAllByRole('button', {
				name: `Remove ${MOCK_CLIENTS[1].name} from favorites`,
			}),
		).toHaveLength(2);

		unmount();
		resetStore();
		renderWithRouter(<ClientsPage />);

		expect(
			await screen.findAllByRole('button', {
				name: `Remove ${MOCK_CLIENTS[1].name} from favorites`,
			}),
		).toHaveLength(2);
	});

	it('keeps favorite state unchanged when the API request fails', async () => {
		const originalFetch = globalThis.fetch;
		renderWithRouter(<ClientsPage />);
		await screen.findAllByText(MOCK_CLIENTS[0].name);

		vi.stubGlobal(
			'fetch',
			vi.fn(() =>
				Promise.resolve(
					new Response(JSON.stringify({ message: 'Favorite update failed' }), {
						status: 500,
						headers: { 'Content-Type': 'application/json' },
					}),
				),
			),
		);

		try {
			await userEvent.click(
				screen.getAllByRole('button', {
					name: `Remove ${MOCK_CLIENTS[0].name} from favorites`,
				})[0],
			);

			expect(await screen.findByRole('alert')).toHaveTextContent('Favorite update failed');
			expect(
				screen.getAllByRole('button', {
					name: `Remove ${MOCK_CLIENTS[0].name} from favorites`,
				})[0],
			).toHaveAttribute('aria-pressed', 'true');
		} finally {
			vi.stubGlobal('fetch', originalFetch);
		}
	});

	it('filters clients by search query matching name', async () => {
		renderWithRouter(<ClientsPage />);

		await screen.findAllByText(MOCK_CLIENTS[0].name);

		const searchInput = screen.getByRole('searchbox', { name: /search clients/i });
		await userEvent.type(searchInput, 'Acme');

		expect(screen.getAllByText('Alexandra Novak').length).toBeGreaterThan(0);

		for (const client of MOCK_CLIENTS.filter(
			(c) => !c.company.toLowerCase().includes('acme') && !c.name.toLowerCase().includes('acme')
		)) {
			expect(screen.queryAllByText(client.name)).toHaveLength(0);
		}
	});

	it('filters clients by search query matching company', async () => {
		renderWithRouter(<ClientsPage />);

		await screen.findAllByText(MOCK_CLIENTS[0].name);

		const searchInput = screen.getByRole('searchbox', { name: /search clients/i });
		await userEvent.type(searchInput, 'NordTech');

		expect(screen.getAllByText('Sofia Petersen').length).toBeGreaterThan(0);
		expect(screen.queryAllByText('Alexandra Novak')).toHaveLength(0);
	});

	it('shows empty state when search has no matches', async () => {
		renderWithRouter(<ClientsPage />);

		await screen.findAllByText(MOCK_CLIENTS[0].name);

		const searchInput = screen.getByRole('searchbox', { name: /search clients/i });
		await userEvent.type(searchInput, 'zzz-no-match-zzz');

		expect(screen.getByText(/no clients found/i)).toBeInTheDocument();
	});

	it('filters clients by active status', async () => {
		renderWithRouter(<ClientsPage />);

		await screen.findAllByText(MOCK_CLIENTS[0].name);

		const activeButton = screen.getByRole('button', { name: /^active$/i });
		await userEvent.click(activeButton);

		await waitFor(() => {
			for (const client of ACTIVE_CLIENTS) {
				expect(screen.getAllByText(client.name).length).toBeGreaterThan(0);
			}

			const nonActiveClients = MOCK_CLIENTS.filter((c) => c.status !== 'active');
			for (const client of nonActiveClients) {
				expect(screen.queryAllByText(client.name)).toHaveLength(0);
			}
		});
	});

	it('opens the client details page from a client card', async () => {
		render(
			<MemoryRouter initialEntries={['/']}>
				<Routes>
					<Route path='/' element={<ClientsPage />} />
					<Route path='/clients/:id' element={<ClientDetailsPage />} />
				</Routes>
			</MemoryRouter>
		);

		const firstClient = MOCK_CLIENTS[0];
		const clientLinks = await screen.findAllByRole('link', { name: new RegExp(firstClient.name, 'i') });

		await userEvent.click(clientLinks[0]);

		expect(await screen.findByText(firstClient.notes)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /activity timeline/i })).toBeInTheDocument();
	});
});
