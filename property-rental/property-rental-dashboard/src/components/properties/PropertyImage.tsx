import { useState } from 'react';
import { cn } from '../../utils/cn';

interface PropertyImageProps {
	src?: string;
	alt: string;
	className?: string;
	imageClassName?: string;
}

function ImagePlaceholder({ alt, className }: { alt: string; className?: string }) {
	return (
		<div
			className={cn(
				'flex h-full w-full flex-col items-center justify-center gap-2 bg-linear-to-br from-slate-100 via-slate-50 to-indigo-50',
				className
			)}
			role='img'
			aria-label={`No image available for ${alt}`}
		>
			<svg className='h-10 w-10 text-slate-300' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={1.5}>
				<path
					strokeLinecap='round'
					strokeLinejoin='round'
					d='M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25'
				/>
			</svg>
			<span className='text-xs font-medium text-slate-400'>No image</span>
		</div>
	);
}

export function PropertyImage({ src, alt, className, imageClassName }: PropertyImageProps) {
	const [hasError, setHasError] = useState(false);
	const showPlaceholder = !src?.trim() || hasError;

	if (showPlaceholder) {
		return <ImagePlaceholder alt={alt} className={className} />;
	}

	return (
		<img
			src={src}
			alt={alt}
			className={cn('h-full w-full object-cover', imageClassName, className)}
			loading='lazy'
			onError={() => setHasError(true)}
		/>
	);
}
