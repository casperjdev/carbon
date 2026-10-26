'use server';

import { mainstreamMakes } from '@/constants';
import { normalizeName } from '@/utils';
import { supabase as sb } from '@/utils/supabase/private';
import { cache } from 'react';

// unique make + model combo
type MotoModelsInfo = {
	Make_ID: number;
	Make_Name: string;
	Model_ID: number;
	Model_Name: string;
};

// search filters
export type Filters = { make?: string; year?: number; type?: string };

// a single card (what is relevant to the front-end)
export type Card = {
	make: string;
	model: string;
	year: number;
	type: string;
	years: number[];
};

// search candidate - used for round-robin matching
type Candidate = { make: string; model: string; makeKey: string; modelKey: string };
// specs for a specific model that has multiple releases
type SpecRow = { year: number; specs: any };

// key for grouping yearly released by model
const pairId = (makeKey: string, modelKey: string) => `${makeKey}|${modelKey}`;

/*
  Get all motorcycle types found in database.
  Database is seeded periodically on new requests.
*/
export async function getAllMotoTypes() {
	const { data: types } = await sb.from('motorcycle_types').select('type, models').order('type');

	return types;
}

/*
  Get all models from make name (and year, if provided)
  Year parameter is optional.
*/
export async function getAllByMakeNameYear(
	makeName: string,
	makeYear?: number,
): Promise<MotoModelsInfo[]> {
	try {
		let baseUrl = `https://vpic.nhtsa.dot.gov/api/vehicles/getmodelsformakeyear/make/${makeName}`;
		if (makeYear) {
			baseUrl += `/modelyear/${makeYear}`;
		}
		baseUrl += `/vehicleType/moto`;
		const params = new URLSearchParams({
			format: 'json',
		});
		const url = `${baseUrl}?${params.toString()}`;
		const apiResponse = await fetch(url);
		if (!apiResponse.ok) {
			throw new Error(`Request failed. Response status: ${apiResponse.status}`);
		}
		const data = await apiResponse.json();
		const resultData = data.Results;
		const modelData: MotoModelsInfo[] = [];
		for (const item of resultData) {
			const { Make_ID, Make_Name, Model_ID, Model_Name } = item;
			modelData.push({ Make_ID, Make_Name, Model_ID, Model_Name });
		}
		return modelData;
	} catch (err) {
		console.error('Failed to fetch all models by make data', err);
		throw err;
	}
}

/*
  Get Candidates for round-robin matching.
  This prevents the list from getting stale (too much results of one make or model) when searching with no filters.
*/
const getCandidates = cache(async (make?: string, year?: number): Promise<Candidate[]> => {
	const makes = make ? [make] : mainstreamMakes;
	const settled = await Promise.allSettled(makes.map((m) => getAllByMakeNameYear(m, year)));
	const lists = settled.flatMap((s) => (s.status === 'fulfilled' ? [s.value] : []));

	const out: Candidate[] = [];
	const seen = new Set<string>();
	const longest = Math.max(0, ...lists.map((l) => l.length));
	for (let i = 0; i < longest; i++) {
		for (const list of lists) {
			const m = list[i];
			if (!m) continue;
			const makeKey = normalizeName(m.Make_Name);
			const modelKey = normalizeName(m.Model_Name);
			const id = pairId(makeKey, modelKey);
			if (seen.has(id)) continue;
			seen.add(id);
			out.push({ make: m.Make_Name, model: m.Model_Name, makeKey, modelKey });
		}
	}
	return out;
});

// Get cached data from database to save requests
async function readStored(cands: Candidate[], year?: number) {
	const makeKeys = [...new Set(cands.map((c) => c.makeKey))];
	const modelKeys = [...new Set(cands.map((c) => c.modelKey))];

	let rowsQ = sb
		.from('motorcycle_specs')
		.select('make_key, model_key, year, specs')
		.in('make_key', makeKeys)
		.in('model_key', modelKeys);
	if (year) rowsQ = rowsQ.in('year', [0, year]);

	const missQ = sb
		.from('motorcycle_misses')
		.select('make_key, model_key')
		.in('make_key', makeKeys)
		.in('model_key', modelKeys)
		.in('year', year ? [0, year] : [0]);

	const [rowsRes, missRes] = await Promise.all([rowsQ, missQ]);
	if (rowsRes.error) console.error('Cache read failed', rowsRes.error.message);

	const rows = new Map<string, SpecRow[]>();
	for (const r of rowsRes.data ?? []) {
		const id = pairId(r.make_key, r.model_key);
		const list = rows.get(id) ?? [];
		list.push({ year: r.year, specs: r.specs });
		rows.set(id, list);
	}
	const misses = new Set((missRes.data ?? []).map((r) => pairId(r.make_key, r.model_key)));
	return { rows, misses };
}

/* UNUSED
export async function getAllMotoMakes(): Promise<UniqueMake[]> {
	try {
		const url = 'https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/moto?format=json';
		const apiResponse = await fetch(url);
		if (!apiResponse.ok) {
			throw new Error(`Request failed. Response status: ${apiResponse.status}`);
		}
		const data = await apiResponse.json();
		const resultData = data.Results;
		const makeData: UniqueMake[] = [];
		for (const item of resultData) {
			const { MakeId, MakeName } = item;
			makeData.push({ MakeId, MakeName });
		}
		return makeData;
	} catch (err) {
		console.error('Failed to fetch moto makes data', err);
		throw err;
	}
} */

// Get data about a model for the first time (if no database record exists)
async function getModel(c: Candidate, year?: number): Promise<SpecRow[]> {
	const apiKey = process.env.APININJA_API_KEY;
	if (!apiKey) throw new Error('APININJA_API_KEY is not set.');

	const params = new URLSearchParams({ make: c.make, model: c.model });
	if (year) params.append('year', String(year));

	const res = await fetch(`https://api.api-ninjas.com/v1/motorcycles?${params}`, {
		headers: { 'X-Api-Key': apiKey },
	});
	if (!res.ok) throw new Error(`API Ninjas responded ${res.status}`);
	const data = await res.json();

	const byYear = new Map<number, any>();
	if (Array.isArray(data)) {
		for (const r of data) {
			const y = Number(r.year);
			if (
				Number.isFinite(y) &&
				normalizeName(r.make) === c.makeKey &&
				normalizeName(r.model) === c.modelKey &&
				(!year || y === year) &&
				!byYear.has(y)
			) {
				byYear.set(y, r);
			}
		}
	}

	if (byYear.size === 0) {
		const { error } = await sb
			.from('motorcycle_misses')
			.upsert({ make_key: c.makeKey, model_key: c.modelKey, year: year ?? 0 });
		if (error) console.error('Miss write failed', error.message);
		return [];
	}

	const now = new Date().toISOString();
	const yearRows = [...byYear.entries()].map(([y, specs]) => ({ year: y, specs }));
	const toStore = yearRows.map((r) => ({
		make_key: c.makeKey,
		model_key: c.modelKey,
		year: r.year,
		specs: r.specs,
		fetched_at: now,
	}));

	if (!year) {
		const newest = yearRows.reduce((a, b) => (b.year > a.year ? b : a));
		toStore.push({ ...toStore.find((r) => r.year === newest.year)!, year: 0 });
	}

	const { error } = await sb
		.from('motorcycle_specs')
		.upsert(toStore, { onConflict: 'make_key,model_key,year' });
	if (error) console.error('Cache write failed', error.message, error.code);

	return yearRows;
}

// Get chunk of models with filters applied
export async function getModelChunk(filters: Filters, cursor: number, size = 6, need = size) {
	const all = await getCandidates(filters.make, filters.year);
	const slice = all.slice(cursor, cursor + size);
	const { rows, misses } = await readStored(slice, filters.year);
	const wantedType = filters.type?.toLowerCase();

	const perModel = await Promise.all(
		slice.map(async (c): Promise<Card | null> => {
			const id = pairId(c.makeKey, c.modelKey);
			if (misses.has(id)) return null;

			const stored = rows.get(id) ?? [];
			const resolved = filters.year ? stored.length > 0 : stored.some((r) => r.year === 0);

			let yearRows: SpecRow[];
			if (resolved) {
				yearRows = stored.filter((r) => r.year > 0);
			} else {
				try {
					yearRows = await getModel(c, filters.year);
				} catch (err) {
					console.error('Specs lookup failed', c.model, err);
					return null;
				}
			}

			const matching = yearRows
				.filter((r) => !filters.year || r.year === filters.year)
				.filter((r) => !wantedType || String(r.specs.type ?? '').toLowerCase() === wantedType)
				.sort((a, b) => b.year - a.year);

			if (matching.length === 0) return null;
			return {
				make: c.make,
				model: c.model,
				year: matching[0].year,
				type: matching[0].specs.type ?? 'Unknown',
				years: matching.map((r) => r.year),
			};
		}),
	);

	const items: Card[] = [];
	let consumed = slice.length;
	for (let i = 0; i < perModel.length; i++) {
		if (perModel[i]) items.push(perModel[i]!);
		if (items.length === need) {
			consumed = i + 1;
			break;
		}
	}

	const nextCursor = cursor + consumed;
	return { items, nextCursor, done: nextCursor >= all.length };
}
