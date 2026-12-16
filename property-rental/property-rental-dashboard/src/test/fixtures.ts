import type { Property, PropertyNote } from '../types/property';
import type { DashboardStats } from '../types/stats';

export const mockNote: PropertyNote = {
	id: 'note-prop-001-1',
	text: 'Recently renovated kitchen with quartz countertops.',
	createdAt: '2026-05-28T14:30:00.000Z'
};

export const mockProperty: Property = {
	id: 'prop-001',
	title: 'Riverside Loft',
	address: '42 Thames Street, London, UK',
	propertyType: 'apartment',
	status: 'available',
	owner: 'Helena Wright',
	price: 2400,
	image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
	lastUpdated: '2026-05-28T14:30:00.000Z',
	notes: [mockNote]
};

export const mockProperty2: Property = {
	id: 'prop-002',
	title: 'Parkview Residence',
	address: '18 Central Park West, New York, NY',
	propertyType: 'apartment',
	status: 'rented',
	owner: 'Marcus Chen',
	price: 5200,
	image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
	lastUpdated: '2026-05-29T09:15:00.000Z',
	notes: [
		{
			id: 'note-prop-002-1',
			text: 'Long-term tenant since 2024.',
			createdAt: '2026-05-27T09:15:00.000Z'
		}
	]
};

export const mockPropertyList: Property[] = [
	mockProperty,
	mockProperty2,
	{
		id: 'prop-003',
		title: 'Oakwood Family Home',
		address: '742 Oak Lane, Austin, TX',
		propertyType: 'house',
		status: 'maintenance',
		owner: 'Sarah Mitchell',
		price: 3100,
		image: '',
		lastUpdated: '2026-05-26T16:45:00.000Z',
		notesCount: 0
	}
];

export const mockStats: DashboardStats = {
	totalProperties: 24,
	availableCount: 10,
	rentedCount: 7,
	maintenanceCount: 3,
	pendingCount: 4,
	averagePrice: 4994,
	totalMonthlyRevenue: 40350,
	recentlyUpdatedCount: 11
};

export function createApiResponse<T>(data: T, meta?: Record<string, unknown>) {
	return {
		ok: true,
		status: 200,
		json: async () => ({ data, ...(meta ? { meta } : {}) })
	} as Response;
}

export function createApiError(status: number, message: string, code = 'HTTP_ERROR') {
	return {
		ok: false,
		status,
		json: async () => ({ error: { message, code } })
	} as Response;
}
