import { useCallback } from 'react';
import { propertyService } from '../services/propertyService';
import type { PropertyStatus } from '../types/property';
import { useAsyncEffect, useAsyncState } from './useAsyncState';

export function useProperty(id: string | undefined) {
	const fetchProperty = useCallback(() => {
		if (!id) return Promise.reject(new Error('Property ID is required'));
		return propertyService.getProperty(id);
	}, [id]);

	const { data, loading, error, refetch } = useAsyncEffect(fetchProperty, [id]);
	const mutation = useAsyncState(data);

	const updateStatus = useCallback(
		async (status: PropertyStatus) => {
			if (!id) return;
			const updated = await mutation.run(propertyService.updateStatus(id, status));
			refetch();
			return updated;
		},
		[id, mutation, refetch]
	);

	const saveNote = useCallback(
		async (text: string, noteId?: string) => {
			if (!id) return;
			if (noteId) {
				await propertyService.updateNote(id, noteId, text);
			} else {
				await propertyService.createNote(id, text);
			}
			await refetch();
		},
		[id, refetch]
	);

	const addNote = useCallback(
		async (text: string) => {
			if (!id) return;
			await propertyService.createNote(id, text);
			await refetch();
		},
		[id, refetch]
	);

	const deleteNote = useCallback(
		async (noteId: string) => {
			if (!id) return;
			await propertyService.deleteNote(id, noteId);
			await refetch();
		},
		[id, refetch]
	);

	return {
		property: data,
		loading,
		error,
		updating: mutation.loading,
		updateError: mutation.error,
		refetch,
		updateStatus,
		saveNote,
		addNote,
		deleteNote
	};
}
