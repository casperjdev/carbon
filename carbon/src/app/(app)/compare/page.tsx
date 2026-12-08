import { CompareSearch } from '@/components/compare/CompareSearch';
import { CompareShell } from '@/components/compare/CompareShell';
import { compareConfig } from '@/components/compare/config';
import { ModelCardSkeleton } from '@/components/global/ModelCard';
import { ModelChunk } from '@/components/global/ModelChunk';
import { getSingleMotorcycle } from '@/lib/vehicles';
import { fetchMotorcycleImage } from '@/lib/vehicles-images';
import { SvgComponent } from '@/types';
import { Filters, Param } from '@/types/filters';
import { toArray } from '@/utils';
import { Suspense } from 'react';

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ m?: Param; q?: Param }>;
}) {
	const sp = await searchParams;

	const refs = [...new Set(toArray(sp.m))];

	const filters: Filters = {
		q: toArray(sp.q)[0]?.trim().slice(0, 60) || undefined,
	};

	const keys = refs.map((r) => {
		return {
			makeKey: r.split('_')[0],
			modelKey: r.split('_')[1],
			year: Number(r.split('_')[2]),
		};
	});

	const models = (
		await Promise.all(keys.map((r) => getSingleMotorcycle(r.makeKey, r.modelKey, r.year)))
	).filter((m) => m !== null);

	const images = await Promise.all(
		models.map((m) => fetchMotorcycleImage(m.makeKey, m.modelKey, String(m.year))),
	);

	const initial = {
		picked: models.map((m, i) => ({
			id: `${m.makeKey}_${m.modelKey}_${m.year}`,
			make: m.make,
			model: m.model,
			makeKey: m.makeKey,
			modelKey: m.modelKey,
			year: m.year,
			type: String(m.specs.type ?? 'Unknown'),
			imageUrl: images[i] ?? null,
		})),
		specs: Object.fromEntries(models.map((m) => [`${m.makeKey}_${m.modelKey}_${m.year}`, m.specs])),
	};

	return (
		<main className='flex flex-col'>
			<CompareShell initial={initial}>
				<CompareSearch q={filters.q} />
				<div className='relative flex-5 grid 2xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-2 lg:px-8 px-2 py-8'>
					<div className='absolute -z-10 inset-0 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
					<Suspense fallback={<ModelCardSkeleton count={3} />}>
						<ModelChunk filters={filters} config={compareConfig} />
					</Suspense>
				</div>
			</CompareShell>
		</main>
	);
}
