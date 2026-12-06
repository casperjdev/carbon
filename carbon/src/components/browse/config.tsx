import { mainstreamMakes } from '@/constants';
import { ModelChunk, ModelListConfig } from '../global/ModelChunk';
import { BrowseCardTemplate } from './BrowseCardTemplate';
import { BrowseYearSelector } from './BrowseYearSelector';
import { Filters } from '@/types/filters';
import { toArray } from '@/utils';

async function loadMore(filters: Filters, cursor: number) {
	'use server';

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

export const browseConfig: ModelListConfig = {
	CardTemplate: BrowseCardTemplate,
	MenuTemplate: BrowseYearSelector,
	chunkSize: 3,
	pageSize: 15,
	loadMore,
};
