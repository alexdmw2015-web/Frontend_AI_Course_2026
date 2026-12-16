import { vi } from 'vitest';
import {
	createApiError,
	createApiResponse,
	mockProperty,
	mockProperty2,
	mockPropertyList,
	mockStats
} from './fixtures';

type FetchHandler = (url: string, init?: RequestInit) => Response | Promise<Response>;

const defaultHandler: FetchHandler = (url, init) => {
	const method = init?.method ?? 'GET';

	if (url.includes('/api/stats')) {
		return Promise.resolve(createApiResponse(mockStats));
	}

	if (url.match(/\/api\/properties\/[^/]+\/status$/) && method === 'PATCH') {
		const id = url.split('/')[3];
		const body = JSON.parse(String(init?.body)) as { status: string };
		const property = mockPropertyList.find((p) => p.id === id) ?? mockProperty;
		return Promise.resolve(createApiResponse({ ...property, status: body.status }));
	}

	if (url.match(/\/api\/properties\/[^/]+\/notes\/[^/]+$/) && method === 'PATCH') {
		const noteId = url.split('/').pop()!;
		const body = JSON.parse(String(init?.body)) as { text: string };
		return Promise.resolve(
			createApiResponse({
				id: noteId,
				text: body.text,
				createdAt: new Date().toISOString()
			})
		);
	}

	if (url.match(/\/api\/properties\/[^/]+\/notes$/) && method === 'POST') {
		const body = JSON.parse(String(init?.body)) as { text: string };
		return Promise.resolve(
			createApiResponse({
				id: 'note-new',
				text: body.text,
				createdAt: new Date().toISOString()
			})
		);
	}

	if (url.match(/\/api\/properties\/prop-404$/)) {
		return Promise.resolve(createApiError(404, 'Property with id "prop-404" not found', 'NOT_FOUND'));
	}

	if (url.match(/\/api\/properties\/[^/?]+$/)) {
		const segments = url.split('/');
		const id = segments[segments.length - 1]?.split('?')[0];
		if (!id) {
			return Promise.resolve(createApiError(404, 'Property not found', 'NOT_FOUND'));
		}
		const property = mockPropertyList.find((p) => p.id === id);
		if (!property) {
			return Promise.resolve(createApiError(404, `Property with id "${id}" not found`, 'NOT_FOUND'));
		}
		return Promise.resolve(createApiResponse(property));
	}

	if (url.startsWith('/api/properties')) {
		const params = new URL(url, 'http://localhost').searchParams;
		let results = [...mockPropertyList];

		const search = params.get('search');
		if (search) {
			const query = search.toLowerCase();
			results = results.filter(
				(p) =>
					p.title.toLowerCase().includes(query) ||
					p.address.toLowerCase().includes(query) ||
					p.owner.toLowerCase().includes(query)
			);
		}

		const status = params.get('status');
		if (status) {
			results = results.filter((p) => p.status === status);
		}

		const propertyType = params.get('propertyType');
		if (propertyType) {
			results = results.filter((p) => p.propertyType === propertyType);
		}

		return Promise.resolve(
			createApiResponse(results, {
				total: results.length,
				filters: { search, status, propertyType }
			})
		);
	}

	return Promise.resolve(createApiError(404, `Unhandled fetch: ${method} ${url}`));
};

export function installFetchMock(handler: FetchHandler = defaultHandler) {
	vi.stubGlobal(
		'fetch',
		vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
			const url = typeof input === 'string' ? input : input.toString();
			return handler(url, init);
		})
	);
}

export { mockProperty, mockProperty2, mockPropertyList, mockStats };
