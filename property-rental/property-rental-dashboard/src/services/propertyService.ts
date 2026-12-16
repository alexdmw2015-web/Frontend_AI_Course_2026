import type { Property, PropertyFilters, PropertyNote, PropertyStatus } from '../types/property';
import { apiClient } from './apiClient';

function buildQuery(filters: PropertyFilters = {}): string {
	const params = new URLSearchParams();

	if (filters.search) params.set('search', filters.search);
	if (filters.status) params.set('status', filters.status);
	if (filters.propertyType) params.set('propertyType', filters.propertyType);

	const query = params.toString();
	return query ? `?${query}` : '';
}

export const propertyService = {
	getProperties(filters?: PropertyFilters) {
		return apiClient.get<Property[]>(`/properties${buildQuery(filters)}`);
	},

	getProperty(id: string) {
		return apiClient.get<Property>(`/properties/${id}`);
	},

	updateStatus(id: string, status: PropertyStatus) {
		return apiClient.patch<Property>(`/properties/${id}/status`, { status });
	},

	createNote(propertyId: string, text: string) {
		return apiClient.post<PropertyNote>(`/properties/${propertyId}/notes`, { text });
	},

	updateNote(propertyId: string, noteId: string, text: string) {
		return apiClient.patch<PropertyNote>(`/properties/${propertyId}/notes/${noteId}`, { text });
	},

	deleteNote(propertyId: string, noteId: string) {
		return apiClient.delete<PropertyNote>(`/properties/${propertyId}/notes/${noteId}`);
	}
};
