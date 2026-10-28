import { Suspense } from 'react';
import { mainstreamMakes } from '@/constants';
import type { Filters } from '@/lib/vehicles';
import { ModelChunk } from '@/components/browse/ModelChunk';

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ make?: string; year?: string; type?: string }>;
}) {
	const sp = await searchParams;
	const year = Number(sp.year);

	const filters: Filters = {
		make: mainstreamMakes.find((m) => m.toLowerCase() === sp.make?.toLowerCase()),
		year: Number.isInteger(year) && year >= 1950 && year <= 2030 ? year : undefined,
		type: sp.type?.slice(0, 40) || undefined,
	};

	return (
		<Suspense key={JSON.stringify(filters)} fallback={'Loading...'}>
			<ModelChunk filters={filters} chunkSize={10} pageSize={20} />
		</Suspense>
	);
}
