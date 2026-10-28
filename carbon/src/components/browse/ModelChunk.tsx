import { Filters, getModelChunk } from '@/lib/vehicles';
import { Suspense } from 'react';

type ModelChunkProps = {
	filters: Filters;
	cursor?: number;
	found?: number;
	depth?: number;
	chunkSize?: number;
	pageSize: number;
};

export async function ModelChunk({
	filters,
	cursor = 0,
	found = 0,
	depth = 0,
	chunkSize = 8,
	pageSize = 16,
}: ModelChunkProps) {
	const remaining = pageSize - found;

	if (remaining <= 0) return null;

	const result = await getModelChunk(filters, cursor, Math.min(chunkSize, remaining));

	const total = found + result.items.length;
	const hasMore = !result.done && total < pageSize;

	return (
		<>
			{result.items.map((item) => (
				<div className='flex flex-row gap-2' key={`${item.make}-${item.model}-${item.year}`}>
					<p>{item.make}</p>
					<p>{item.model}</p>
					<p>{item.year}</p>
					<p>{item.type}</p>
					<p>{item.years.join(', ')}</p>
				</div>
			))}

			{hasMore && (
				<Suspense fallback={<ChunkSkeleton />}>
					<ModelChunk
						filters={filters}
						cursor={result.nextCursor}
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

function ChunkSkeleton() {
	return (
		<div className='flex flex-row gap-2' aria-label='Loading motorcycles'>
			<div className='h-5 w-24 animate-pulse rounded bg-neutral-200' />
			<div className='h-5 w-32 animate-pulse rounded bg-neutral-200' />
			<div className='h-5 w-16 animate-pulse rounded bg-neutral-200' />
		</div>
	);
}
