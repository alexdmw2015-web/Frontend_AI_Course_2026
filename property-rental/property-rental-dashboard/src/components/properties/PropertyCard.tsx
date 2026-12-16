import { Link } from 'react-router-dom';
import type { Property } from '../../types/property';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { Card } from '../ui/Card';
import { PropertyImage } from './PropertyImage';
import { PropertyStatusBadge } from './PropertyStatusBadge';
import { PropertyTypeBadge } from './PropertyTypeBadge';

interface PropertyCardProps {
	property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
	const notesCount = property.notesCount ?? property.notes?.length ?? 0;

	return (
		<Link to={`/properties/${property.id}`} className='group block'>
			<Card padding='none' className='overflow-hidden transition-shadow hover:shadow-md'>
				<div className='aspect-16/10 overflow-hidden bg-slate-100'>
					<PropertyImage
						src={property.image}
						alt={property.title}
						imageClassName='transition-transform duration-300 group-hover:scale-105'
					/>
				</div>
				<div className='p-4'>
					<div className='mb-2 flex flex-wrap items-center gap-2'>
						<PropertyStatusBadge status={property.status} />
						<PropertyTypeBadge type={property.propertyType} />
					</div>
					<h3 className='font-semibold text-slate-900 group-hover:text-indigo-600'>{property.title}</h3>
					<p className='mt-1 text-sm text-slate-500 line-clamp-1'>{property.address}</p>
					<p className='mt-2 text-xs text-slate-500'>
						{notesCount} {notesCount === 1 ? 'note' : 'notes'}
					</p>
					<div className='mt-3 flex items-center justify-between border-t border-slate-100 pt-3'>
						<div>
							<p className='text-lg font-semibold text-slate-900'>
								{formatCurrency(property.price)}
								<span className='text-xs font-normal text-slate-500'>/mo</span>
							</p>
							<p className='text-xs text-slate-500'>{property.owner}</p>
						</div>
						<p className='text-xs text-slate-400'>{formatDate(property.lastUpdated)}</p>
					</div>
				</div>
			</Card>
		</Link>
	);
}
