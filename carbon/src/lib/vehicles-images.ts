import 'server-only';
import { normalizeName } from '@/utils';
import { supabase } from '@/utils/supabase/private';

export interface VehicleQuery {
	make: string;
	model: string;
	year?: string;
}

export async function fetchMotorcycleImage(
	make: string,
	model: string,
	year?: string,
): Promise<string | null> {
	if (!make || !model) return null;
	const apiKey = process.env.CARIMAGES_API_KEY;
	const apiSecret = process.env.CARIMAGES_SECRET_KEY;
	if (!apiKey || !apiSecret) {
		console.error('Missing CarImages credentials in .env.local');
		return null;
	}
	const cleanMake = encodeURIComponent(normalizeName(make));
	const cleanModel = encodeURIComponent(normalizeName(model));
	const storedImgUrl = await getMotorcycleImageFromDB(cleanMake, cleanModel, year?.toString());
	if (storedImgUrl) {
		return storedImgUrl;
	}
	let url = `https://carimagesapi.com/api/v1/signed-url?api_key=${apiKey}&api_secret=${apiSecret}&type=moto&make=${cleanMake}&model=${cleanModel}`;
	if (year) {
		url += `&year=${year}`;
	}
	try {
		const response = await fetch(url);
		if (!response.ok) {
			console.warn(`CarImagesAPI rejected signed URL request: ${response.status}`);
			return null;
		}

		const data = await response.json();
		if (data.url) {
			await storeMotorcycleImageInDB(cleanMake, cleanModel, year?.toString() || null, data.url);
		}
		return data?.url || null;
	} catch (error) {
		console.error(`Failed to generate signed URL for ${make} ${model}:`, error);
		return null;
	}
}

export async function fetchBatchMotorcycleImages(
	vehicles: VehicleQuery[],
): Promise<(string | null)[]> {
	const apiKey = process.env.CARIMAGES_API_KEY;
	const apiSecret = process.env.CARIMAGES_SECRET_KEY;

	if (!apiKey || !apiSecret) {
		console.error('Missing CarImages credentials in .env.local');
		return vehicles.map(() => null);
	}

	const batchLimit = vehicles.slice(0, 50);
	if (batchLimit.length === 0) return [];

	const TTL_SECONDS = 604800;

	// Normalize every vehicle. Year is always a valid integer (0 = unknown),
	// so the lookup key matches what we store in the DB.
	const normalizedBatch = batchLimit.map((v, index) => {
		const make_key = v.make.trim().toLowerCase();
		const model_key = v.model
			.replace(/\(.*\)/g, '')
			.trim()
			.toLowerCase();
		const parsedYear = v.year ? parseInt(v.year.trim(), 10) : NaN;
		const year = Number.isNaN(parsedYear) ? 0 : parsedYear;

		return {
			originalIndex: index,
			raw: v,
			make_key,
			model_key,
			year,
			key: `${make_key}|${model_key}|${year}`,
		};
	});

	const uniqueModelKeys = [...new Set(normalizedBatch.map((v) => v.model_key))];

	const { data: existingRecords, error: dbError } = await supabase
		.from('motorcycle_images')
		.select('make_key, model_key, year, image_url')
		.in('model_key', uniqueModelKeys);

	if (dbError) {
		console.error('Supabase fetch error:', dbError.message);
	}

	const existingMap = new Map<string, string>();
	(existingRecords ?? []).forEach((record) => {
		// Treat a NULL year in the DB the same as 0
		existingMap.set(`${record.make_key}|${record.model_key}|${record.year ?? 0}`, record.image_url);
	});

	const results: (string | null)[] = new Array(batchLimit.length).fill(null);
	const missingVehicles: typeof normalizedBatch = [];

	normalizedBatch.forEach((v) => {
		const cached = existingMap.get(v.key);
		if (cached) {
			results[v.originalIndex] = cached;
		} else {
			missingVehicles.push(v);
		}
	});

	if (missingVehicles.length > 0) {
		// Dedupe by key so we never request or insert the same record twice
		const uniqueMissing = [...new Map(missingVehicles.map((v) => [v.key, v])).values()];

		const url = `https://carimagesapi.com/api/v1/signed-urls?api_key=${apiKey}`;

		const payload = {
			expires_in: TTL_SECONDS,
			images: uniqueMissing.map((mv) => ({
				make: normalizeName(mv.raw.make.trim()),
				model: normalizeName(mv.raw.model.trim()),
				...(mv.year ? { year: String(mv.year) } : {}),
				type: 'moto',
			})),
		};

		try {
			const response = await fetch(url, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-Api-Secret': apiSecret,
				},
				body: JSON.stringify(payload),
			});

			if (response.ok) {
				const data = await response.json();

				if (data?.urls && Array.isArray(data.urls)) {
					const urlByKey = new Map<string, string>();
					const recordsToUpsert: any[] = [];
					const expiresAt = new Date(Date.now() + TTL_SECONDS * 1000).toISOString();

					uniqueMissing.forEach((mv, i) => {
						const fetchedUrl = data.urls[i] || null;
						if (!fetchedUrl) return;

						urlByKey.set(mv.key, fetchedUrl);
						recordsToUpsert.push({
							make_key: normalizeName(mv.make_key),
							model_key: normalizeName(mv.model_key),
							year: mv.year,
							image_url: fetchedUrl,
							expires_at: expiresAt,
							is_primary: true,
						});
					});

					// Fill results for ALL missing vehicles, including in-batch duplicates
					missingVehicles.forEach((mv) => {
						results[mv.originalIndex] = urlByKey.get(mv.key) ?? null;
					});

					if (recordsToUpsert.length > 0) {
						// onConflict must match a real unique constraint/index on these columns
						const { error: upsertError } = await supabase
							.from('motorcycle_images')
							.upsert(recordsToUpsert, { onConflict: 'make_key,model_key,year' });

						if (upsertError) {
							console.error(
								'Failed to save new URLs to Supabase:',
								upsertError.code,
								upsertError.message,
								upsertError.details,
							);
						}
					}
				}
			} else {
				const errorText = await response.text();
				console.error(`CarImagesAPI batch request failed (${response.status}):`, errorText);
			}
		} catch (error) {
			console.error('Failed to execute batch image fetch:', error);
		}
	}

	return results;
}

async function getMotorcycleImageFromDB(
	make: string,
	model: string,
	year?: string,
): Promise<string | null> {
	const nowIso = new Date().toISOString();

	let query = supabase
		.from('motorcycle_images')
		.select('image_url')
		.eq('make_key', make)
		.eq('model_key', model)
		.eq('is_primary', true)
		.gt('expires_at', nowIso);

	if (year) {
		query = query.eq('year', year);
	}

	const { data, error } = await query.maybeSingle();
	if (error) {
		console.error('Error fetching favorites:', error.message, error.code, error.details);
		throw new Error('Failed to fetch favorites');
	}
	return data?.image_url || null;
}

async function storeMotorcycleImageInDB(
	make: string,
	model: string,
	year: string | null,
	imageUrl: string,
) {
	const expirationDate = new Date();
	expirationDate.setSeconds(expirationDate.getSeconds() + 604800);

	const { data, error } = await supabase
		.from('motorcycle_images')
		.upsert(
			{
				make_key: make,
				model_key: model,
				year: year,
				image_url: imageUrl,
				expires_at: expirationDate.toISOString(),
				is_primary: true,
			},
			{
				onConflict: 'make_key, model_key, year',
			},
		)
		.select();
	if (error) {
		console.error('Error storing moto image:', error.message, error.code, error.details);
		throw new Error('Failed to store moto image');
	}
	return data;
}
