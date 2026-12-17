import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import type { Client, ClientActivity, UpdateClientPayload } from '../types/client';
import { MOCK_CLIENT_ACTIVITIES, MOCK_CLIENTS } from './mockData';

let clientsDb: Client[] = [];

function resetApiMock() {
	clientsDb = MOCK_CLIENTS.map((client) => ({ ...client }));
}

function jsonResponse(body: unknown, status = 200) {
	return Promise.resolve(
		new Response(JSON.stringify(body), {
			status,
			headers: { 'Content-Type': 'application/json' }
		})
	);
}

function getClientId(pathname: string) {
	return pathname.split('/')[3];
}

resetApiMock();

globalThis.addEventListener('client-crm:reset-api-mock', resetApiMock);

vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
	const url = new URL(input.toString());
	const method = init?.method ?? 'GET';

	if (url.pathname === '/api/clients' && method === 'GET') {
		return jsonResponse(clientsDb.map((client) => ({ ...client })));
	}

	if (url.pathname.match(/^\/api\/clients\/[^/]+$/)) {
		const clientId = getClientId(url.pathname);
		const client = clientsDb.find((item) => item.id === clientId);

		if (!client) {
			return jsonResponse({ error: `Client with id "${clientId}" not found` }, 404);
		}

		if (method === 'GET') {
			return jsonResponse({ ...client });
		}

		if (method === 'PUT') {
			const payload = JSON.parse(String(init?.body)) as UpdateClientPayload;
			const updatedClient = { ...client, ...payload, lastContactAt: client.lastContactAt };

			clientsDb = clientsDb.map((item) => (item.id === clientId ? updatedClient : item));

			return jsonResponse({ ...updatedClient });
		}
	}

	if (url.pathname.match(/^\/api\/clients\/[^/]+\/favorite$/) && method === 'PATCH') {
		const clientId = getClientId(url.pathname);
		const client = clientsDb.find((item) => item.id === clientId);

		if (!client) {
			return jsonResponse({ message: 'Client not found' }, 404);
		}

		const payload = JSON.parse(String(init?.body)) as { isFavorite?: unknown };
		if (typeof payload.isFavorite !== 'boolean') {
			return jsonResponse({ message: 'isFavorite must be a boolean' }, 400);
		}

		const updatedClient = { ...client, isFavorite: payload.isFavorite };
		clientsDb = clientsDb.map((item) => (item.id === clientId ? updatedClient : item));

		return jsonResponse({ ...updatedClient });
	}

	if (url.pathname.match(/^\/api\/clients\/[^/]+\/activities$/) && method === 'GET') {
		const clientId = getClientId(url.pathname);
		const activities = MOCK_CLIENT_ACTIVITIES.filter(
			(activity): activity is ClientActivity => activity.clientId === clientId
		).sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());

		return jsonResponse(activities.map((activity) => ({ ...activity })));
	}

	return jsonResponse({ error: 'Not found' }, 404);
});

afterEach(() => {
	cleanup();
	resetApiMock();
});
