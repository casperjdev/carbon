import { Filters, getModelChunk } from '@/lib/vehicles';
import { Suspense } from 'react';

const MAX_CHUNKS = 8;

type ModelChunkProps = {
	filters: Filters;
	cursor?: number;
	found?: number;
	depth?: number;
	chunkSize?: number;
	pageSize?: number;
};

export async function ModelChunk({
	filters,
	cursor = 0,
	found = 0,
	depth = 0,
	chunkSize = 4,
	pageSize = 16,
}: ModelChunkProps) {
	const r = await getModelChunk(filters, cursor, chunkSize, pageSize - found);
	const total = found + r.items.length;
	const full = total === pageSize;
	const more = !full && !r.done && depth < MAX_CHUNKS - 1;

	return (
		<>
			{r.items.map((item) => (
				<div className='flex flex-row gap-2' key={`${item.make}-${item.model}-${item.year}`}>
					<p>{item.make}</p>
					<p>{item.model}</p>
					<p>{item.year}</p>
					<p>{item.type}</p>
					<p>{...item.years}</p>
				</div>
			))}

			{more && (
				<Suspense fallback={'Loading...'}>
					<ModelChunk
						filters={filters}
						cursor={r.nextCursor}
						found={total}
						depth={depth + 1}
						chunkSize={chunkSize}
						pageSize={pageSize}
					/>
				</Suspense>
			)}
		</>
	);
}
