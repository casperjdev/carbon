import { Suspense } from 'react';
import { mainstreamMakes } from '@/constants';
import { getAllMotoMakes, getAllMotoTypes, getAllMotoYears, type Filters } from '@/lib/vehicles';
import { ModelChunk } from '@/components/browse/ModelChunk';
import { BrowseFilters } from '@/components/browse/BrowseFilters';
import { ModelCardSkeleton } from '@/components/browse/ModelCard';
import { normalizeName } from '@/utils';
import { Filter, FilterIcon } from 'lucide-react';
import { BrowseSidebar } from '@/components/browse/BrowseSidebar';

type Param = string | string[] | undefined;

const toArray = (value: Param): string[] =>
	value === undefined ? [] : Array.isArray(value) ? value : [value];

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ make?: Param; year?: Param; type?: Param }>;
}) {
	const sp = await searchParams;

	const makes = await getAllMotoMakes();
	const types = await getAllMotoTypes();
	const years = await getAllMotoYears();

	const filters: Filters = {
		makes: [
			...new Set(
				toArray(sp.make).flatMap((value) => {
					const key = normalizeName(value);
					const match = mainstreamMakes.find((m) => normalizeName(m) === key);
					return match ? [match] : [];
				}),
			),
		],
		years: [
			...new Set(
				toArray(sp.year)
					.map(Number)
					.filter((y) => Number.isInteger(y) && y >= 1950 && y <= 2030),
			),
		],
		types: [
			...new Set(
				toArray(sp.type)
					.map((t) => t.slice(0, 40).trim())
					.filter(Boolean),
			),
		],
	};

	return (
		<main className='w-full min-h-svh relative xl:px-8'>
			<div className='absolute inset-0 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
			<div className='relative w-full flex flex-row lg:gap-2 items-start'>
				<BrowseSidebar {...{ makes, types, years, filters }} />
				<div className='flex-5 grid 2xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-2 lg:px-8 px-2 py-8'>
					<Suspense key={JSON.stringify(filters)} fallback={<ModelCardSkeleton count={3} />}>
						<ModelChunk filters={filters} chunkSize={3} pageSize={15} />
					</Suspense>
				</div>
			</div>
		</main>
	);
}
