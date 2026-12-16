import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createApiError, createApiResponse, mockProperty } from '../test/fixtures';
import { installFetchMock } from '../test/mock-api';
import { renderPropertyDetailPage } from '../test/render';

describe('PropertyDetailPage', () => {
	beforeEach(() => {
		installFetchMock();
	});

	it('shows loading state initially', () => {
		renderPropertyDetailPage('prop-001');

		expect(screen.getByRole('status', { name: /loading property details/i })).toBeInTheDocument();
	});

	it('renders property details after loading', async () => {
		renderPropertyDetailPage('prop-001');

		expect(await screen.findByRole('heading', { name: 'Riverside Loft' })).toBeInTheDocument();
		expect(screen.getByText('42 Thames Street, London, UK')).toBeInTheDocument();
		expect(screen.getByText('Helena Wright')).toBeInTheDocument();
		expect(screen.getAllByText('Available').length).toBeGreaterThan(0);
		expect(screen.getByText('Apartment')).toBeInTheDocument();
		expect(
			within(screen.getByRole('region', { name: 'Notes history' })).getByText(
				'Recently renovated kitchen with quartz countertops.'
			)
		).toBeInTheDocument();
	});

	it('shows note history with creation dates', async () => {
		const { container } = renderPropertyDetailPage('prop-001');

		expect(await screen.findByText('Notes history')).toBeInTheDocument();
		expect(
			within(screen.getByRole('region', { name: 'Notes history' })).getByText(
				'Recently renovated kitchen with quartz countertops.'
			)
		).toBeInTheDocument();
		expect(
			container.querySelector('time[datetime="2026-05-28T14:30:00.000Z"]')
		).toBeInTheDocument();
	});

	it('shows not found state for missing property', async () => {
		renderPropertyDetailPage('prop-404');

		expect(await screen.findByText('Property not found')).toBeInTheDocument();
	});

	it('updates property status', async () => {
		const user = userEvent.setup();

		renderPropertyDetailPage('prop-001');
		await screen.findByRole('heading', { name: 'Riverside Loft' });

		await user.selectOptions(screen.getByLabelText('Status'), 'rented');
		await user.click(screen.getByRole('button', { name: 'Save status' }));

		expect(await screen.findByText('Status updated successfully')).toBeInTheDocument();
		expect(fetch).toHaveBeenCalledWith(
			'/api/properties/prop-001/status',
			expect.objectContaining({
				method: 'PATCH',
				body: JSON.stringify({ status: 'rented' })
			})
		);
	});

	it('updates existing note text', async () => {
		const user = userEvent.setup();

		renderPropertyDetailPage('prop-001');

		await screen.findByText('Recently renovated kitchen with quartz countertops.');
		await user.click(screen.getByRole('button', { name: 'Edit note' }));
		const textarea = screen.getByRole('textbox', { name: 'Edit note' });

		await user.clear(textarea);
		await user.type(textarea, 'Updated note content');
		await user.click(screen.getByRole('button', { name: 'Save changes' }));

		expect(await screen.findByText('Note updated successfully')).toBeInTheDocument();
		expect(fetch).toHaveBeenCalledWith(
			'/api/properties/prop-001/notes/note-prop-001-1',
			expect.objectContaining({
				method: 'PATCH',
				body: JSON.stringify({ text: 'Updated note content' })
			})
		);
	});

	it('deletes a note after confirmation and refreshes the property', async () => {
		const user = userEvent.setup();
		let notes = [...(mockProperty.notes ?? [])];

		installFetchMock((url, init) => {
			const method = init?.method ?? 'GET';
			if (url === '/api/properties/prop-001' && method === 'GET') {
				return createApiResponse({ ...mockProperty, notes });
			}
			if (url === '/api/properties/prop-001/notes/note-prop-001-1' && method === 'DELETE') {
				const deletedNote = notes.find((note) => note.id === 'note-prop-001-1');
				notes = notes.filter((note) => note.id !== 'note-prop-001-1');
				return createApiResponse(deletedNote);
			}
			return createApiError(404, `Unhandled fetch: ${method} ${url}`);
		});

		renderPropertyDetailPage('prop-001');
		const noteText = 'Recently renovated kitchen with quartz countertops.';
		await screen.findByText(noteText);
		await user.click(screen.getByRole('button', { name: 'Delete note' }));
		await user.click(screen.getByRole('button', { name: 'Confirm delete' }));

		expect(await screen.findByText('Note deleted successfully')).toBeInTheDocument();
		await waitFor(() => expect(screen.queryByText(noteText)).not.toBeInTheDocument());
		expect(fetch).toHaveBeenCalledWith(
			'/api/properties/prop-001/notes/note-prop-001-1',
			expect.objectContaining({ method: 'DELETE' })
		);
	});

	it('creates a note when property has no existing notes', async () => {
		const user = userEvent.setup();

		renderPropertyDetailPage('prop-003');
		await screen.findByRole('heading', { name: 'Oakwood Family Home' });

		const textarea = screen.getByLabelText('New note');
		await user.type(textarea, 'Brand new note for this property');
		await user.click(screen.getByRole('button', { name: 'Add note' }));

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				'/api/properties/prop-003/notes',
				expect.objectContaining({
					method: 'POST',
					body: JSON.stringify({ text: 'Brand new note for this property' })
				})
			);
		});
		expect(await screen.findByText('Note added successfully')).toBeInTheDocument();
	});

	it('adds a separate note without replacing the existing primary note', async () => {
		const user = userEvent.setup();

		renderPropertyDetailPage('prop-001');
		await screen.findByRole('heading', { name: 'Riverside Loft' });

		const primaryNote = 'Recently renovated kitchen with quartz countertops.';
		await user.type(screen.getByLabelText('New note'), 'Follow up with owner next week');
		await user.click(screen.getByRole('button', { name: 'Add note' }));

		expect(await screen.findByText('Note added successfully')).toBeInTheDocument();
		expect(
			within(screen.getByRole('region', { name: 'Notes history' })).getByText(primaryNote)
		).toBeInTheDocument();
		expect(fetch).toHaveBeenCalledWith(
			'/api/properties/prop-001/notes',
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({ text: 'Follow up with owner next week' })
			})
		);
		expect(fetch).not.toHaveBeenCalledWith(
			'/api/properties/prop-001/notes/note-prop-001-1',
			expect.objectContaining({ method: 'PATCH' })
		);
	});
});
