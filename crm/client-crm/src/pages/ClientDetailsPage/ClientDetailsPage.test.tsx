import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MOCK_CLIENT_ACTIVITIES, MOCK_CLIENTS } from '../../test/mockData';
import { renderWithRouter } from '../../test/renderWithRouter';
import { ClientDetailsPage } from './ClientDetailsPage';

const KNOWN_CLIENT = MOCK_CLIENTS[0]; // Alexandra Novak from Acme Corp

describe('ClientDetailsPage', () => {
	it('shows loading state initially', () => {
		renderWithRouter(<ClientDetailsPage />, {
			initialPath: `/clients/${KNOWN_CLIENT.id}`,
			path: '/clients/:id'
		});

		expect(screen.getByLabelText(/loading client/i)).toBeInTheDocument();
	});

	it('displays full client details after load', async () => {
		renderWithRouter(<ClientDetailsPage />, {
			initialPath: `/clients/${KNOWN_CLIENT.id}`,
			path: '/clients/:id'
		});

		expect(await screen.findByText(KNOWN_CLIENT.name)).toBeInTheDocument();
		expect(screen.getByText(KNOWN_CLIENT.email)).toBeInTheDocument();
		expect(screen.getByText(KNOWN_CLIENT.phone)).toBeInTheDocument();
		expect(screen.getAllByText(KNOWN_CLIENT.company).length).toBeGreaterThan(0);
		expect(screen.getByText(KNOWN_CLIENT.accountOwner)).toBeInTheDocument();
		expect(screen.getByText(KNOWN_CLIENT.industry)).toBeInTheDocument();
		expect(screen.getByText(KNOWN_CLIENT.notes)).toBeInTheDocument();
	});

	it('displays the client activity timeline', async () => {
		renderWithRouter(<ClientDetailsPage />, {
			initialPath: `/clients/${KNOWN_CLIENT.id}`,
			path: '/clients/:id'
		});

		const firstActivity = MOCK_CLIENT_ACTIVITIES.find((activity) => activity.clientId === KNOWN_CLIENT.id);

		expect(await screen.findByRole('heading', { name: /activity timeline/i })).toBeInTheDocument();
		expect(screen.getByText(firstActivity?.title ?? '')).toBeInTheDocument();
	});

	it('renders back link to clients page', async () => {
		renderWithRouter(<ClientDetailsPage />, {
			initialPath: `/clients/${KNOWN_CLIENT.id}`,
			path: '/clients/:id'
		});

		await screen.findByText(KNOWN_CLIENT.name);

		const backLink = screen.getByRole('link', { name: /back to clients/i });
		expect(backLink).toBeInTheDocument();
		expect(backLink).toHaveAttribute('href', '/');
	});

	it('renders edit link to the client edit page', async () => {
		renderWithRouter(<ClientDetailsPage />, {
			initialPath: `/clients/${KNOWN_CLIENT.id}`,
			path: '/clients/:id'
		});

		await screen.findByText(KNOWN_CLIENT.name);

		const editLink = screen.getByRole('link', { name: /edit client/i });
		expect(editLink).toBeInTheDocument();
		expect(editLink).toHaveAttribute('href', `/clients/${KNOWN_CLIENT.id}/edit`);
	});

	it('shows not found message for unknown client id', async () => {
		renderWithRouter(<ClientDetailsPage />, {
			initialPath: '/clients/does-not-exist',
			path: '/clients/:id'
		});

		const errorMessage = await screen.findByRole('alert');
		expect(errorMessage).toHaveTextContent(/not found/i);
	});
});
