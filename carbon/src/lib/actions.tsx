'use server';

import { mainstreamMakes } from '@/constants';
import type { Filters } from '@/lib/vehicles';
import { ModelChunk } from '../components/browse/ModelChunk';

export async function loadMore(filters: Filters, cursor: number) {
	// Server actions are public endpoints, so don't trust the client's input.
	const safe: Filters = {
		makes: (filters.makes ?? []).filter((m) => mainstreamMakes.includes(m)).slice(0, 10),
		years: (filters.years ?? [])
			.filter((y) => Number.isInteger(y) && y >= 1950 && y <= 2030)
			.slice(0, 5),
		types: (filters.types ?? []).map((t) => String(t).slice(0, 40)).slice(0, 10),
	};

	const safeCursor = Number.isInteger(cursor) && cursor > 0 ? cursor : 0;

	return (
		<ModelChunk infinite={true} filters={safe} cursor={safeCursor} chunkSize={3} pageSize={15} />
	);
}
