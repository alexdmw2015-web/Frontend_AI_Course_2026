import { ApiError, type ApiErrorResponse, type ApiSuccessResponse } from '../types/api';

const BASE_URL = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
	const response = await fetch(`${BASE_URL}${path}`, {
		headers: {
			'Content-Type': 'application/json',
			...options.headers
		},
		...options
	});

	const body = await response.json();

	if (!response.ok) {
		const errorBody = body as ApiErrorResponse;
		throw new ApiError(
			response.status,
			errorBody.error?.message ?? 'Request failed',
			errorBody.error?.code ?? 'HTTP_ERROR',
			errorBody.error?.details
		);
	}

	return (body as ApiSuccessResponse<T>).data;
}

export const apiClient = {
	get: <T>(path: string) => request<T>(path),
	post: <T>(path: string, data: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(data) }),
	patch: <T>(path: string, data: unknown) => request<T>(path, { method: 'PATCH', body: JSON.stringify(data) }),
	delete: <T>(path: string) => request<T>(path, { method: 'DELETE' })
};
