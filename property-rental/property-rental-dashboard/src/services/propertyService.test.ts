import { createApiResponse } from '../test/fixtures';
import { propertyService } from './propertyService';

describe('propertyService', () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createApiResponse([])));
	});

	it('builds query string from filters', async () => {
		await propertyService.getProperties({
			search: 'london',
			status: 'available',
			propertyType: 'apartment'
		});

		expect(fetch).toHaveBeenCalledWith(
			'/api/properties?search=london&status=available&propertyType=apartment',
			expect.any(Object)
		);
	});

	it('requests a single property by id', async () => {
		await propertyService.getProperty('prop-002');

		expect(fetch).toHaveBeenCalledWith('/api/properties/prop-002', expect.any(Object));
	});

	it('patches property status', async () => {
		await propertyService.updateStatus('prop-001', 'rented');

		expect(fetch).toHaveBeenCalledWith(
			'/api/properties/prop-001/status',
			expect.objectContaining({
				method: 'PATCH',
				body: JSON.stringify({ status: 'rented' })
			})
		);
	});

	it('creates a note for a property', async () => {
		await propertyService.createNote('prop-001', 'New note text');

		expect(fetch).toHaveBeenCalledWith(
			'/api/properties/prop-001/notes',
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({ text: 'New note text' })
			})
		);
	});

	it('updates an existing note', async () => {
		await propertyService.updateNote('prop-001', 'note-1', 'Updated note');

		expect(fetch).toHaveBeenCalledWith(
			'/api/properties/prop-001/notes/note-1',
			expect.objectContaining({
				method: 'PATCH',
				body: JSON.stringify({ text: 'Updated note' })
			})
		);
	});

	it('deletes an existing note', async () => {
		await propertyService.deleteNote('prop-001', 'note-1');

		expect(fetch).toHaveBeenCalledWith(
			'/api/properties/prop-001/notes/note-1',
			expect.objectContaining({ method: 'DELETE' })
		);
	});
});
