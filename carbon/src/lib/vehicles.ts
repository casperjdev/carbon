'use server';

import { cache } from 'react';

import { mainstreamMakes } from '@/constants';
import { normalizeName } from '@/utils';
import { supabase as sb } from '@/utils/supabase/private';

type MotoModelsInfo = {
	Make_ID: number;
	Make_Name: string;
	Model_ID: number;
	Model_Name: string;
};

export type Filters = {
	makes?: string[];
	years?: number[];
	types?: string[];
};

type NormalizedFilters = {
	makes: string[];
	years: number[];
	types: Set<string>;
};

export type MakesList = {
	make_key: string;
	make: string;
	models: number;
}[];

export type TypesList = {
	type: string;
	models: number;
}[];

export type YearsList = {
	year: string;
	models: number;
}[];

export type Card = {
	make: string;
	model: string;
	makeKey: string;
	modelKey: string;
	year: number;
	type: string;
	years: number[];
};

export type Candidate = {
	make: string;
	model: string;
	makeKey: string;
	modelKey: string;
};

type SpecRow = {
	year: number;
	specs: Record<string, unknown> & {
		type?: string;
		year?: number | string;
	};
};

type StoredRow = {
	make_key: string;
	model_key: string;
	year: number;
	specs: SpecRow['specs'];
};

type MissRow = {
	make_key: string;
	model_key: string;
	year: number;
};

type ChunkResult = {
	items: Card[];
	nextCursor: number;
	done: boolean;
};

export type SingleMotorcycleDetail = {
	make: string;
	model: string;
	makeKey: string;
	modelKey: string;
	year: number;
	specs: SpecRow['specs'];
	years: number[];
};

const pairId = (makeKey: string, modelKey: string) => `${makeKey}|${modelKey}`;
const missId = (id: string, year: number) => `${id}|${year}`;

const INITIAL_CHUNK_SIZE = 8;
const MAX_CHUNK_SIZE = 32;

export async function getAllMotoTypes(): Promise<TypesList> {
	const { data, error } = await sb.from('motorcycle_types').select('type, models').order('type');

	if (error) {
		console.error('Failed to fetch motorcycle types', error);
		throw new Error('Failed to fetch motorcycle types');
	}

	return data ?? [];
}

export async function getAllMotoMakes(): Promise<MakesList> {
	const { data, error } = await sb
		.from('motorcycle_makes')
		.select('make_key, make, models')
		.order('make');

	if (error) {
		console.error('Failed to fetch motorcycle makes', error);
		throw new Error('Failed to fetch motorcycle makes');
	}

	return data ?? [];
}

export async function getAllMotoYears(): Promise<YearsList> {
	const { data, error } = await sb
		.from('motorcycle_years')
		.select('year, models')
		.order('year', { ascending: false });

	if (error) {
		console.error('Failed to fetch motorcycle years', error);
		throw new Error('Failed to fetch motorcycle years');
	}

	return data ?? [];
}

export async function getAllByMakeNameYear(
	makeName: string,
	makeYear?: number,
): Promise<MotoModelsInfo[]> {
	const make = makeName.trim();

	if (!make) return [];

	try {
		let url =
			'https://vpic.nhtsa.dot.gov/api/vehicles/' +
			`getmodelsformakeyear/make/${encodeURIComponent(make)}`;

		if (makeYear) {
			url += `/modelyear/${makeYear}`;
		}

		url += '/vehicleType/moto?format=json';

		const response = await fetch(url, {
			next: {
				revalidate: 60 * 60 * 24,
			},
		});

		if (!response.ok) {
			throw new Error(`NHTSA responded ${response.status}`);
		}

		const payload = await response.json();

		if (!Array.isArray(payload.Results)) {
			throw new Error('Unexpected NHTSA response');
		}

		return payload.Results.map((item: MotoModelsInfo) => ({
			Make_ID: item.Make_ID,
			Make_Name: item.Make_Name,
			Model_ID: item.Model_ID,
			Model_Name: item.Model_Name,
		}));
	} catch (error) {
		console.error('Failed to fetch vPIC models', makeName, makeYear, error);
		throw error;
	}
}

export const getModelCandidates = cache(
	async (makesKey: string, yearsKey: string): Promise<Candidate[]> => {
		const makes = makesKey ? makesKey.split('|') : mainstreamMakes;
		const years: (number | undefined)[] = yearsKey ? yearsKey.split(',').map(Number) : [undefined];

		const jobs = makes.flatMap((name) => years.map((y) => getAllByMakeNameYear(name, y)));
		const results = await Promise.allSettled(jobs);

		const lists = results.flatMap((result) =>
			result.status === 'fulfilled' ? [result.value] : [],
		);

		if (lists.length === 0 && jobs.length > 0) {
			throw new Error('Could not retrieve motorcycle candidates from vPIC');
		}

		const output: Candidate[] = [];
		const seen = new Set<string>();
		const longest = Math.max(0, ...lists.map((list) => list.length));

		for (let i = 0; i < longest; i++) {
			for (const list of lists) {
				const item = list[i];
				if (!item?.Make_Name || !item.Model_Name) continue;

				const makeKey = normalizeName(item.Make_Name);
				const modelKey = normalizeName(item.Model_Name);

				if (!makeKey || !modelKey) continue;

				const id = pairId(makeKey, modelKey);

				if (seen.has(id)) continue;
				seen.add(id);

				output.push({
					make: item.Make_Name,
					model: item.Model_Name,
					makeKey,
					modelKey,
				});
			}
		}

		return output;
	},
);

async function getSingleCandidate(makeKey: string, modelKey: string): Promise<Candidate | null> {
	const makeName = mainstreamMakes.find((m) => normalizeName(m) === makeKey);
	if (!makeName) return null;

	const list = await getAllByMakeNameYear(makeName);
	const item = list.find((i) => normalizeName(i.Model_Name) === modelKey);

	return item ? { make: item.Make_Name, model: item.Model_Name, makeKey, modelKey } : null;
}

async function readStored(
	candidates: Candidate[],
	years?: number[],
): Promise<{
	rows: Map<string, SpecRow[]>;
	misses: Set<string>;
}> {
	const rows = new Map<string, SpecRow[]>();
	const misses = new Set<string>();

	if (candidates.length === 0) {
		return { rows, misses };
	}

	const makeKeys = [...new Set(candidates.map((c) => c.makeKey))];
	const modelKeys = [...new Set(candidates.map((c) => c.modelKey))];
	const candidateIds = new Set(candidates.map((c) => pairId(c.makeKey, c.modelKey)));

	let rowsQuery = sb
		.from('motorcycle_specs')
		.select('make_key, model_key, year, specs')
		.in('make_key', makeKeys)
		.in('model_key', modelKeys);

	if (years?.length) {
		rowsQuery = rowsQuery.in('year', [0, ...years]);
	}

	let missQuery = sb
		.from('motorcycle_misses')
		.select('make_key, model_key, year')
		.in('make_key', makeKeys)
		.in('model_key', modelKeys)
		.in('year', years?.length ? years : [0]);

	const [rowsResult, missesResult] = await Promise.all([rowsQuery, missQuery]);

	if (rowsResult.error) {
		console.error('Cache read failed', rowsResult.error);
		throw new Error('Failed to read motorcycle specifications');
	}

	if (missesResult.error) {
		console.error('Miss cache read failed', missesResult.error);
		throw new Error('Failed to read motorcycle misses');
	}

	for (const row of (rowsResult.data ?? []) as StoredRow[]) {
		const id = pairId(row.make_key, row.model_key);

		if (!candidateIds.has(id)) continue;

		const list = rows.get(id) ?? [];
		list.push({ year: Number(row.year), specs: row.specs });
		rows.set(id, list);
	}

	for (const row of (missesResult.data ?? []) as MissRow[]) {
		const id = pairId(row.make_key, row.model_key);
		if (candidateIds.has(id)) {
			misses.add(missId(id, Number(row.year)));
		}
	}

	return { rows, misses };
}

async function getModel(candidate: Candidate, year?: number): Promise<SpecRow[]> {
	const apiKey = process.env.APININJA_API_KEY;

	if (!apiKey) {
		throw new Error('APININJA_API_KEY is not set');
	}

	const params = new URLSearchParams({
		make: candidate.make,
		model: candidate.model,
	});

	if (year) {
		params.set('year', String(year));
	}

	const response = await fetch(`https://api.api-ninjas.com/v1/motorcycles?${params.toString()}`, {
		headers: { 'X-Api-Key': apiKey },
		next: {
			revalidate: 60 * 60 * 24 * 7,
		},
	});

	if (!response.ok) {
		throw new Error(`API Ninjas responded ${response.status}`);
	}

	const data: unknown = await response.json();

	if (!Array.isArray(data)) {
		throw new Error('Unexpected API Ninjas response');
	}

	const byYear = new Map<number, SpecRow['specs']>();

	for (const item of data) {
		if (!item || typeof item !== 'object') continue;

		const record = item as Record<string, unknown>;
		const recordYear = Number(record.year);

		if (
			!Number.isInteger(recordYear) ||
			recordYear <= 0 ||
			normalizeName(String(record.make ?? '')) !== candidate.makeKey ||
			normalizeName(String(record.model ?? '')) !== candidate.modelKey ||
			(year !== undefined && recordYear !== year)
		) {
			continue;
		}

		if (!byYear.has(recordYear)) {
			byYear.set(recordYear, record as SpecRow['specs']);
		}
	}

	const yearRows: SpecRow[] = [...byYear.entries()].map(([recordYear, specs]) => ({
		year: recordYear,
		specs,
	}));

	if (yearRows.length === 0) {
		const { error } = await sb.from('motorcycle_misses').upsert(
			{
				make_key: candidate.makeKey,
				model_key: candidate.modelKey,
				year: year ?? 0,
			},
			{ onConflict: 'make_key,model_key,year' },
		);

		if (error) {
			console.error('Miss write failed', error);
		}

		return [];
	}

	const fetchedAt = new Date().toISOString();

	const toStore = yearRows.map((row) => ({
		make_key: candidate.makeKey,
		model_key: candidate.modelKey,
		year: row.year,
		specs: row.specs,
		fetched_at: fetchedAt,
	}));

	if (!year) {
		const newest = yearRows.reduce((a, b) => (b.year > a.year ? b : a));

		toStore.push({
			...toStore.find((row) => row.year === newest.year)!,
			year: 0,
		});
	}

	const { error: upsertError } = await sb.from('motorcycle_specs').upsert(toStore, {
		onConflict: 'make_key,model_key,year',
	});

	if (upsertError) {
		console.error('Cache write failed', upsertError);
		throw new Error('Failed to cache motorcycle specifications');
	}

	const { error: clearMissError } = await sb
		.from('motorcycle_misses')
		.delete()
		.eq('make_key', candidate.makeKey)
		.eq('model_key', candidate.modelKey)
		.eq('year', year ?? 0);

	if (clearMissError) {
		console.error('Failed to clear stale miss', clearMissError);
	}

	return yearRows;
}

async function resolveCandidate(
	candidate: Candidate,
	stored: SpecRow[],
	misses: Set<string>,
	filters: NormalizedFilters,
): Promise<Card | null> {
	const id = pairId(candidate.makeKey, candidate.modelKey);
	const { years, types } = filters;

	const targets = years.length ? years : [0];
	const collected: SpecRow[] = [];

	await Promise.all(
		targets.map(async (target) => {
			const have =
				target === 0 ? stored.some((r) => r.year === 0) : stored.some((r) => r.year === target);

			if (have) {
				collected.push(...stored.filter((r) => r.year > 0 && (target === 0 || r.year === target)));
				return;
			}

			if (misses.has(missId(id, target))) return;

			try {
				const fetched = await getModel(candidate, target || undefined);
				collected.push(...fetched);
			} catch (error) {
				console.error('Specs lookup failed', candidate.make, candidate.model, target, error);
			}
		}),
	);

	const byYear = new Map<number, SpecRow>();
	for (const row of collected) byYear.set(row.year, row);

	const matching = [...byYear.values()]
		.filter((row) => !years.length || years.includes(row.year))
		.filter(
			(row) =>
				types.size === 0 ||
				types.has(
					String(row.specs.type ?? '')
						.trim()
						.toLowerCase(),
				),
		)
		.sort((a, b) => b.year - a.year);

	if (matching.length === 0) return null;

	return {
		make: candidate.make,
		model: candidate.model,
		makeKey: candidate.makeKey,
		modelKey: candidate.modelKey,
		year: matching[0].year,
		type: String(matching[0].specs.type ?? 'Unknown'),
		years: matching.map((row) => row.year),
	};
}

export async function getModelChunk(filters: Filters, cursor = 0, size = 16): Promise<ChunkResult> {
	const normalized: NormalizedFilters = {
		makes: [...new Set((filters.makes ?? []).map((m) => m.trim()).filter(Boolean))].sort(),
		years: [...new Set((filters.years ?? []).filter(Number.isInteger))].sort((a, b) => b - a),
		types: new Set((filters.types ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean)),
	};

	const all = await getModelCandidates(normalized.makes.join('|'), normalized.years.join(','));

	const pageSize = Math.max(0, Math.floor(size));
	let nextCursor = Math.max(0, Math.floor(cursor));

	if (pageSize === 0 || nextCursor >= all.length) {
		return {
			items: [],
			nextCursor: Math.min(nextCursor, all.length),
			done: nextCursor >= all.length,
		};
	}

	const items: Card[] = [];
	const seen = new Set<string>();
	let chunkSize = INITIAL_CHUNK_SIZE;

	while (items.length < pageSize && nextCursor < all.length) {
		const end = Math.min(nextCursor + chunkSize, all.length);
		const candidates = all.slice(nextCursor, end);

		const { rows, misses } = await readStored(candidates, normalized.years);

		const results = await Promise.all(
			candidates.map((candidate) =>
				resolveCandidate(
					candidate,
					rows.get(pairId(candidate.makeKey, candidate.modelKey)) ?? [],
					misses,
					normalized,
				),
			),
		);

		let pageFilledAt: number | null = null;

		for (let i = 0; i < results.length; i++) {
			const card = results[i];
			if (!card) continue;

			const id = pairId(normalizeName(card.make), normalizeName(card.model));

			if (seen.has(id)) continue;

			seen.add(id);
			items.push(card);

			if (items.length >= pageSize) {
				pageFilledAt = i;
				break;
			}
		}

		if (pageFilledAt !== null) {
			nextCursor += pageFilledAt + 1;
			break;
		}

		nextCursor = end;
		chunkSize = Math.min(chunkSize * 2, MAX_CHUNK_SIZE);
	}

	return {
		items: items.slice(0, pageSize),
		nextCursor,
		done: nextCursor >= all.length,
	};
}

export type MotorcycleDetail = {
	make: string;
	model: string;
	makeKey: string;
	modelKey: string;
	year: number;
	specs: SpecRow['specs'];
	years: number[];
};

export async function getSingleMotorcycle(
	makeKey: string,
	modelKey: string,
	year: number,
): Promise<MotorcycleDetail | null> {
	if (!Number.isInteger(year) || year < 1950 || year > 2030) return null;

	const { data, error } = await sb
		.from('motorcycle_specs')
		.select('year, specs')
		.eq('make_key', makeKey)
		.eq('model_key', modelKey)
		.gt('year', 0)
		.order('year', { ascending: false });

	if (error) {
		console.error('Failed to read motorcycle', makeKey, modelKey, error);
		throw new Error('Failed to read motorcycle');
	}

	let rows: SpecRow[] = (data ?? []).map((r) => ({ year: Number(r.year), specs: r.specs }));
	let hit = rows.find((r) => r.year === year);

	// 2. miss: resolve display names, then fetch through the existing cache-writing path
	if (!hit) {
		const known = rows[0]?.specs;
		const candidate: Candidate | null = known
			? {
					make: String(known.make ?? ''),
					model: String(known.model ?? ''),
					makeKey,
					modelKey,
				}
			: await getSingleCandidate(makeKey, modelKey);

		if (!candidate?.make || !candidate.model) return null;

		const fetched = await getModel(candidate, year);
		hit = fetched.find((r) => r.year === year);
		if (!hit) return null;

		rows = [...rows, hit].sort((a, b) => b.year - a.year);
	}

	return {
		make: String(hit.specs.make ?? makeKey),
		model: String(hit.specs.model ?? modelKey),
		makeKey,
		modelKey,
		year,
		specs: hit.specs,
		years: rows.map((r) => r.year),
	};
}
