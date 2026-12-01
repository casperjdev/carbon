'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Filters } from '@/lib/vehicles';
import { loadMore } from '../../lib/actions';
import { Button } from '../ui/Button';

export function LoadMore({
	filters,
	cursor,
	fallback,
}: {
	filters: Filters;
	cursor: number;
	fallback: ReactNode;
}) {
	const sentinel = useRef<HTMLDivElement>(null);
	const [next, setNext] = useState<ReactNode>(null);
	const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

	useEffect(() => {
		const el = sentinel.current;
		if (!el || status !== 'idle') return;

		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;

				observer.disconnect();
				setStatus('loading');
				loadMore(filters, cursor).then(setNext, () => setStatus('error'));
			},
			{ rootMargin: '600px' }, // start loading before the user reaches the bottom
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, [filters, cursor, status]);

	if (next) return <>{next}</>;

	return (
		<>
			{status === 'loading' && fallback}
			{status === 'error' ? (
				<Button className='col-span-full' onClick={() => setStatus('idle')}>
					Failed to load. Retry
				</Button>
			) : (
				<div ref={sentinel} className='col-span-full h-px' aria-hidden />
			)}
		</>
	);
}
