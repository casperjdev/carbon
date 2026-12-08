'use server';

import { browseConfig } from '@/components/browse/config';
import { compareConfig } from '@/components/compare/config';
import { ModelChunk } from '@/components/global/ModelChunk';
import { mainstreamMakes } from '@/constants';
import { getSingleMotorcycle } from '@/lib/vehicles';
import { Filters } from '@/types/filters';
import { toArray } from '@/utils';

export async function loadMoreBrowse(filters: Filters, cursor: number) {
	const safe: Filters = {
		makes: (filters.makes ?? []).filter((m) => mainstreamMakes.includes(m)).slice(0, 10),
		years: (filters.years ?? [])
			.filter((y) => Number.isInteger(y) && y >= 1950 && y <= 2030)
			.slice(0, 5),
		types: (filters.types ?? []).map((t) => String(t).slice(0, 40)).slice(0, 10),
		q: toArray(filters.q)[0]?.trim().slice(0, 60) || undefined,
	};

	const safeCursor = Number.isInteger(cursor) && cursor > 0 ? cursor : 0;

	return <ModelChunk filters={safe} config={browseConfig} cursor={safeCursor} />;
}

export async function loadMoreCompare(filters: Filters, cursor: number) {
	const safe: Filters = {
		makes: (filters.makes ?? []).filter((m) => mainstreamMakes.includes(m)).slice(0, 10),
		years: (filters.years ?? [])
			.filter((y) => Number.isInteger(y) && y >= 1950 && y <= 2030)
			.slice(0, 5),
		types: (filters.types ?? []).map((t) => String(t).slice(0, 40)).slice(0, 10),
		q: toArray(filters.q)[0]?.trim().slice(0, 60) || undefined,
	};

	const safeCursor = Number.isInteger(cursor) && cursor > 0 ? cursor : 0;

	return <ModelChunk filters={safe} config={compareConfig} cursor={safeCursor} />;
}

export async function getCompareSpecs(makeKey: string, modelKey: string, year: number) {
	const m = await getSingleMotorcycle(makeKey, modelKey, year);
	return m?.specs ?? null;
}
