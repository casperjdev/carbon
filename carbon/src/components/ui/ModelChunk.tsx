import { getModelChunk } from '@/lib/vehicles';
import { Suspense } from 'react';

const TARGET = 15;
const CHUNK = 3;
const MAX_CHUNKS = 10;

export async function ModelChunk({
	make,
	year,
	cursor = 0,
	found = 0,
	depth = 0,
}: {
	make: string;
	year: number;
	cursor?: number;
	found?: number;
	depth?: number;
}) {
	const r = await getModelChunk(make, year, cursor, CHUNK);
	const total = found + r.items.length;
	const more = !r.done && total < TARGET && depth < MAX_CHUNKS - 1;

	return (
		<>
			{r.items.map((item) => (
				<div className='flex flex-row gap-2' key={`${item.make}-${item.model}`}>
					<p>{item.make}</p>
					<p>{item.model}</p>
					<p>{item.year}</p>
					<p>{item.type}</p>
				</div>
			))}

			{more && (
				<Suspense fallback={'Loading...'}>
					<ModelChunk
						make={make}
						year={year}
						cursor={r.nextCursor}
						found={total}
						depth={depth + 1}
					/>
				</Suspense>
			)}
		</>
	);
}
