import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PropertyFiltersBar } from '../components/properties/PropertyFilters';
import { PropertyGrid } from '../components/properties/PropertyGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { PageHeader } from '../components/ui/PageHeader';
import { useDebounce } from '../hooks/useDebounce';
import { useProperties } from '../hooks/useProperties';
import type { PropertyFilters, PropertyStatus, PropertyType } from '../types/property';

function parseFilters(params: URLSearchParams): PropertyFilters {
	return {
		search: params.get('search') ?? '',
		status: (params.get('status') as PropertyStatus) ?? '',
		propertyType: (params.get('propertyType') as PropertyType) ?? ''
	};
}

export function PropertiesPage() {
	const [searchParams, setSearchParams] = useSearchParams();
	const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
	const debouncedSearch = useDebounce(filters.search, 300);

	const queryFilters = useMemo(
		() => ({
			search: debouncedSearch || undefined,
			status: filters.status || undefined,
			propertyType: filters.propertyType || undefined
		}),
		[debouncedSearch, filters.status, filters.propertyType]
	);

	const { properties, loading, error, refetch } = useProperties(queryFilters);

	const updateParam = useCallback(
		(key: string, value: string) => {
			const next = new URLSearchParams(searchParams);
			if (value) {
				next.set(key, value);
			} else {
				next.delete(key);
			}
			setSearchParams(next, { replace: true });
		},
		[searchParams, setSearchParams]
	);

	const clearFilters = useCallback(() => {
		setSearchParams({}, { replace: true });
	}, [setSearchParams]);

	return (
		<div>
			<PageHeader title='Properties' description='Browse and manage your rental property portfolio.' />

			<PropertyFiltersBar
				filters={filters}
				onSearchChange={(value) => updateParam('search', value)}
				onStatusChange={(value) => updateParam('status', value)}
				onTypeChange={(value) => updateParam('propertyType', value)}
				onClear={clearFilters}
			/>

			{loading && <LoadingSpinner label='Loading properties...' />}

			{!loading && error && <ErrorState message={error} onRetry={refetch} />}

			{!loading && !error && properties.length === 0 && (
				<EmptyState
					title='No properties match your filters'
					description="Try adjusting your search or filter criteria to find what you're looking for."
					actionLabel='Clear filters'
					onAction={clearFilters}
				/>
			)}

			{!loading && !error && properties.length > 0 && (
				<>
					<p className='mb-4 text-sm text-slate-500'>
						Showing {properties.length} {properties.length === 1 ? 'property' : 'properties'}
					</p>
					<PropertyGrid properties={properties} />
				</>
			)}
		</div>
	);
}
