import { Filters, getModelChunk } from '@/lib/vehicles';
import { Suspense } from 'react';
import { ModelCard, ModelCardSkeleton } from './ModelCard';
import { LoadMore } from './LoadMore';
import { fetchBatchMotorcycleImages, fetchMotorcycleImage } from '@/lib/vehicles-images';

type ModelChunkProps = {
	filters: Filters;
	infinite: boolean;
	cursor?: number;
	found?: number;
	depth?: number;
	chunkSize?: number;
	pageSize: number;
};

export async function ModelChunk({
	filters,
	infinite = false,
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
	const pageFull = total >= pageSize;

	const batchItems = result.items.map((i) => {
		return {
			make: i.make,
			model: i.model,
			year: i.year.toString(),
		};
	});
	const images = await fetchBatchMotorcycleImages(batchItems);

	return (
		<>
			{result.items.map((item, index) => (
				<ModelCard
					item={item}
					imageUrl={images[index]!}
					key={`${item.makeKey}-${item.modelKey}-${item.year}`}
				/>
			))}

			{!result.done &&
				(pageFull && infinite ? (
					<LoadMore
						filters={filters}
						cursor={result.nextCursor}
						fallback={<ModelCardSkeleton count={chunkSize} />}
					/>
				) : (
					<Suspense fallback={<ModelCardSkeleton count={chunkSize} />}>
						<ModelChunk
							filters={filters}
							infinite={infinite}
							cursor={result.nextCursor}
							found={total}
							depth={depth + 1}
							chunkSize={chunkSize}
							pageSize={pageSize}
						/>
					</Suspense>
				))}
		</>
	);
}
