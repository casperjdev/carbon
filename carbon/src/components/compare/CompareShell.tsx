'use client';

import { useEffect, type ReactNode } from 'react';
import { useCompareStore, type Picked } from '@/stores/compare';
import { CompareSlots } from './CompareSlots';
import { CompareTable } from './CompareTable';

type Initial = { picked: Picked[]; specs: Record<string, Record<string, unknown>> };

export const CompareShell = ({ initial, children }: { initial: Initial; children: ReactNode }) => {
	const seeded = useCompareStore((s) => s.seeded);
	const storePicked = useCompareStore((s) => s.picked);
	const storeSpecs = useCompareStore((s) => s.specs);

	const picked = seeded ? storePicked : initial.picked;
	const specs = seeded ? storeSpecs : initial.specs;

	useEffect(() => {
		useCompareStore.getState().seed(initial.picked, initial.specs);
		return () => useCompareStore.setState({ seeded: false });
	}, []);

	useEffect(() => {
		if (!seeded) return;
		const qs = new URLSearchParams(window.location.search);
		qs.delete('m');
		picked.forEach((p) => qs.append('m', p.id));
		const query = qs.toString();
		window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
	}, [picked, seeded]);

	const full = picked.length === 2;

	return (
		<>
			<CompareSlots picked={picked} />

			{full &&
				(picked.every((p) => specs[p.id]) ? (
					<CompareTable picked={picked} specs={specs} />
				) : (
					<p className='py-12 text-center text-zinc-600'>Loading specs…</p>
				))}

			{/* hidden, not unmounted: scroll position and loaded pages survive */}
			<div className={full ? 'hidden' : 'contents'}>{children}</div>
		</>
	);
};
