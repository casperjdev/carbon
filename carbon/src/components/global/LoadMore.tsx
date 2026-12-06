'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../ui/Button';

export type ActionType = (cursor: number) => Promise<ReactNode>;

export function LoadMore({
	action,
	cursor,
	fallback,
}: {
	action: ActionType;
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
				action(cursor).then(setNext, () => setStatus('error'));
			},
			{ rootMargin: '600px' },
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, [action, cursor, status]);

	if (next) return <>{next}</>;

	return (
		<>
			{status === 'loading' && fallback}
			{status === 'error' ? (
				<Button className='col-span-full py-4' onClick={() => setStatus('idle')}>
					Failed to load. Retry
				</Button>
			) : (
				<div ref={sentinel} className='col-span-full h-px' aria-hidden />
			)}
		</>
	);
}
