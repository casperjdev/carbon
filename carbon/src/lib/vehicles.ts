'use server';

import { normalizeName } from '@/utils';
import { supabase as sb } from '@/utils/supabase/private';

type UniqueMake = {
	MakeId: number;
	MakeName: string;
};
type MotoModelsInfo = {
	Make_ID: number;
	Make_Name: string;
	Model_ID: number;
	Model_Name: string;
};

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
}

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

export async function getSpecsByMakeModelYear(
	makeName: string,
	modelName: string,
	makeYear?: number,
) {
	const apiKey = process.env.APININJA_API_KEY;

	const key = {
		make_key: normalizeName(makeName),
		model_key: normalizeName(modelName),
		year: makeYear ?? 0,
	};

	const { data: row, error: readErr } = await sb
		.from('motorcycle_specs')
		.select('specs, fetched_at')
		.match(key)
		.maybeSingle();
	if (readErr) console.error('Cache read failed', readErr); // fall through to the API

	if (row) {
		return row.specs;
	}

	try {
		const baseUrl = 'https://api.api-ninjas.com/v1/motorcycles';
		const params = new URLSearchParams();
		params.append('make', makeName);

		if (modelName) params.append('model', modelName);
		if (makeYear) params.append('year', makeYear.toString());
		if (!apiKey)
			throw new Error(
				'API key is missing. Please set the NEXT_PUBLIC_APININJA_API_KEY environment variable.',
			);

		const url = `${baseUrl}?${params.toString()}`;
		const apiResponse = await fetch(url, {
			method: 'GET',
			headers: {
				'X-Api-Key': apiKey,
				'Content-Type': 'application/json',
			},
		});
		if (!apiResponse.ok) {
			throw new Error(`Request failed. Response status: ${apiResponse.status}`);
		}
		const data = await apiResponse.json();

		if (!Array.isArray(data)) return null;

		const matches = data.filter(
			(r) =>
				normalizeName(r.make) === key.make_key &&
				normalizeName(r.model) === key.model_key &&
				(!makeYear || Number(r.year) === makeYear),
		);

		if (matches.length === 0) return null;

		const best = matches.reduce((a, b) => (Number(b.year) > Number(a.year) ? b : a));

		const rows = matches
			.filter((r) => Number.isFinite(Number(r.year)))
			.map((r) => ({
				make_key: key.make_key,
				model_key: key.model_key,
				year: Number(r.year),
				specs: r,
				fetched_at: new Date().toISOString(),
			}));

		if (!makeYear) {
			rows.push({ ...rows.find((r) => r.year === Number(best.year))!, year: 0 });
		}

		const { error: writeErr } = await sb
			.from('motorcycle_specs')
			.upsert(rows, { onConflict: 'make_key,model_key,year' });
		if (writeErr) console.error('Cache write failed', writeErr.message, writeErr.code);

		return best;
	} catch (err) {
		console.error('Failed to fetch specs data', err);
		throw err;
	}
}

export async function getCachedSpecsForModels(
	makeName: string,
	modelNames: string[],
	year?: number,
) {
	const makeKey = normalizeName(makeName);
	const yearKey = year ?? 0;
	const modelKeys = [...new Set(modelNames.map(normalizeName))];

	const { data: cached } = await sb
		.from('motorcycle_specs')
		.select('model_key, specs')
		.eq('make_key', makeKey)
		.eq('year', yearKey)
		.in('model_key', modelKeys);

	return {
		specsByKey: new Map(cached?.map((r) => [r.model_key, r.specs])),
	};
}

export type Card = { make: string; model: string; year: string; type: string };

export async function getModelChunk(make: string, year: number, cursor: number, size = 6) {
	const all = await getAllByMakeNameYear(make, year);
	const seen = new Set<string>();
	const candidates = all.filter((m) => {
		const k = normalizeName(m.Model_Name);
		if (seen.has(k)) return false;
		seen.add(k);
		return true;
	});

	const slice = candidates.slice(cursor, cursor + size);
	const { specsByKey } = await getCachedSpecsForModels(
		make,
		slice.map((m) => m.Model_Name),
		year,
	);

	const results = await Promise.all(
		slice.map(async (m): Promise<Card | null> => {
			const k = normalizeName(m.Model_Name);

			let specs = specsByKey.get(k) ?? null;
			if (!specs) {
				try {
					specs = await getSpecsByMakeModelYear(m.Make_Name, m.Model_Name, year);
				} catch (err) {
					console.error('Specs lookup failed', m.Model_Name, err);
					return null;
				}
			}
			return specs
				? { make: m.Make_Name, model: m.Model_Name, year: specs.year, type: specs.type }
				: null;
		}),
	);

	const nextCursor = cursor + slice.length;
	return {
		items: results.filter((r): r is Card => r !== null),
		nextCursor,
		done: nextCursor >= candidates.length,
	};
}
