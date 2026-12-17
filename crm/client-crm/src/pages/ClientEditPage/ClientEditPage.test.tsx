import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetClientsDb } from '../../api/clients';
import { useClientsStore } from '../../store/clientsStore';
import { MOCK_CLIENTS } from '../../test/mockData';
import { ClientDetailsPage } from '../ClientDetailsPage/ClientDetailsPage';
import { ClientEditPage } from './ClientEditPage';

const KNOWN_CLIENT = MOCK_CLIENTS[1];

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

function renderEditRoute(clientId = KNOWN_CLIENT.id) {
	return render(
		<MemoryRouter initialEntries={[`/clients/${clientId}/edit`]}>
			<Routes>
				<Route path='/clients/:id/edit' element={<ClientEditPage />} />
				<Route path='/clients/:id' element={<ClientDetailsPage />} />
			</Routes>
		</MemoryRouter>
	);
}

describe('ClientEditPage', () => {
	beforeEach(() => {
		resetClientsDb();
		resetStore();
	});

	it('prefills editable client fields', async () => {
		renderEditRoute();

		expect(await screen.findByDisplayValue(KNOWN_CLIENT.name)).toBeInTheDocument();
		expect(screen.getByDisplayValue(KNOWN_CLIENT.company)).toBeInTheDocument();
		expect(screen.getByDisplayValue(KNOWN_CLIENT.email)).toBeInTheDocument();
		expect(screen.getByDisplayValue(KNOWN_CLIENT.phone)).toBeInTheDocument();
		expect(screen.getByDisplayValue(KNOWN_CLIENT.accountOwner)).toBeInTheDocument();
		expect(screen.getByDisplayValue(KNOWN_CLIENT.industry)).toBeInTheDocument();
	});

	it('validates required and formatted fields before saving', async () => {
		const user = userEvent.setup();
		renderEditRoute();

		const nameInput = await screen.findByDisplayValue(KNOWN_CLIENT.name);
		const emailInput = screen.getByDisplayValue(KNOWN_CLIENT.email);
		const valueInput = screen.getByDisplayValue(String(KNOWN_CLIENT.value));

		await user.clear(nameInput);
		await user.clear(emailInput);
		await user.type(emailInput, 'not-an-email');
		await user.clear(valueInput);
		await user.type(valueInput, '-1');
		await user.click(screen.getByRole('button', { name: /save changes/i }));

		expect(screen.getByText(/name is required/i)).toBeInTheDocument();
		expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
		expect(screen.getByText(/value must be a non-negative number/i)).toBeInTheDocument();
	});

	it('updates status and profile fields, then navigates back to details', async () => {
		const user = userEvent.setup();
		renderEditRoute();

		const nameInput = await screen.findByDisplayValue(KNOWN_CLIENT.name);
		const statusSelect = screen.getByLabelText(/status/i);
		const ownerInput = screen.getByDisplayValue(KNOWN_CLIENT.accountOwner);

		await user.clear(nameInput);
		await user.type(nameInput, 'Marcus Webb Updated');
		await user.selectOptions(statusSelect, 'inactive');
		await user.clear(ownerInput);
		await user.type(ownerInput, 'Priya Shah');
		await user.click(screen.getByRole('button', { name: /save changes/i }));

		expect(await screen.findByRole('heading', { name: /marcus webb updated/i })).toBeInTheDocument();
		expect(screen.getByText('Priya Shah')).toBeInTheDocument();
		expect(screen.getAllByText('inactive').length).toBeGreaterThan(0);
	});

	it('returns to details without saving when cancelled', async () => {
		const user = userEvent.setup();
		renderEditRoute();

		const nameInput = await screen.findByDisplayValue(KNOWN_CLIENT.name);
		await user.clear(nameInput);
		await user.type(nameInput, 'Cancelled Change');
		await user.click(screen.getByRole('button', { name: /cancel/i }));

		await waitFor(() => {
			expect(screen.queryByRole('heading', { name: /edit client/i })).not.toBeInTheDocument();
		});

		expect(screen.queryByText('Cancelled Change')).not.toBeInTheDocument();
	});
});
