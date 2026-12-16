import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { installFetchMock } from '../test/mock-api';
import { renderWithRouter } from '../test/render';
import { PropertiesPage } from './PropertiesPage';

describe('PropertiesPage', () => {
	beforeEach(() => {
		vi.useFakeTimers({ shouldAdvanceTime: true });
		installFetchMock();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('renders property list after loading', async () => {
		renderWithRouter(<PropertiesPage />, { routerProps: { initialEntries: ['/properties'] } });

		expect(await screen.findByText('Showing 3 properties')).toBeInTheDocument();
		expect(screen.getByText('Riverside Loft')).toBeInTheDocument();
		expect(screen.getByText('Parkview Residence')).toBeInTheDocument();
		expect(screen.getByText('Oakwood Family Home')).toBeInTheDocument();
		expect(screen.getAllByText('1 note')).toHaveLength(2);
		expect(screen.getByText('0 notes')).toBeInTheDocument();
	});

	it('filters properties by search query in URL params', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

		renderWithRouter(<PropertiesPage />, { routerProps: { initialEntries: ['/properties'] } });
		await screen.findByText('Showing 3 properties');

		await user.type(screen.getByLabelText('Search'), 'parkview');
		await vi.advanceTimersByTimeAsync(300);

		await waitFor(() => {
			expect(screen.getByText('Showing 1 property')).toBeInTheDocument();
		});
		expect(screen.getByText('Parkview Residence')).toBeInTheDocument();
		expect(screen.queryByText('Riverside Loft')).not.toBeInTheDocument();
	});

	it('filters properties by status', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

		renderWithRouter(<PropertiesPage />, { routerProps: { initialEntries: ['/properties'] } });
		await screen.findByText('Showing 3 properties');

		await user.selectOptions(screen.getByLabelText('Status'), 'rented');

		await waitFor(() => {
			expect(screen.getByText('Showing 1 property')).toBeInTheDocument();
		});
		expect(screen.getByText('Parkview Residence')).toBeInTheDocument();
	});

	it('shows empty state when no properties match filters', async () => {
		renderWithRouter(<PropertiesPage />, {
			routerProps: { initialEntries: ['/properties?search=nonexistent-property'] }
		});

		expect(await screen.findByText('No properties match your filters')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
	});

	it('clears all filters when clear button is clicked', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

		renderWithRouter(<PropertiesPage />, {
			routerProps: { initialEntries: ['/properties?status=rented'] }
		});

		await screen.findByText('Showing 1 property');
		await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
		await vi.advanceTimersByTimeAsync(300);

		expect(await screen.findByText('Showing 3 properties')).toBeInTheDocument();
	});

	it('links property cards to detail pages', async () => {
		renderWithRouter(<PropertiesPage />, { routerProps: { initialEntries: ['/properties'] } });

		await screen.findByText('Riverside Loft');

		expect(screen.getByRole('link', { name: /riverside loft/i })).toHaveAttribute('href', '/properties/prop-001');
	});
});
