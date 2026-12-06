import { ComponentType, ReactNode, Suspense } from 'react';
import { TemplateProps, ModelCard, ModelCardSkeleton } from './ModelCard';
import { ActionType, LoadMore } from './LoadMore';
import { fetchBatchMotorcycleImages, fetchMotorcycleImage } from '@/lib/vehicles-images';
import { getModelChunk } from '@/lib/vehicles';
import { Filters } from '@/types/filters';

export type ModelListConfig = {
	CardTemplate: ComponentType<TemplateProps>;
	MenuTemplate?: ComponentType<TemplateProps>;
	chunkSize: number;
	pageSize: number;
	loadMore?: (filters: Filters, cursor: number) => Promise<ReactNode>; // present = infinite
};

type ModelChunkProps = {
	filters: Filters;
	config: ModelListConfig;
	cursor?: number;
	found?: number;
};

export async function ModelChunk(props: ModelChunkProps) {
	const { filters, config, cursor = 0, found = 0 } = props;
	const { CardTemplate, MenuTemplate, chunkSize, pageSize } = config;
	const loadMore = config.loadMore?.bind(null, filters);

	const remaining = pageSize - found;

	if (remaining <= 0) return null;

	const result = await getModelChunk(filters, cursor, Math.min(chunkSize, remaining));
	const total = found + result.items.length;
	const images = await fetchBatchMotorcycleImages(
		result.items.map((i) => ({ make: i.make, model: i.model, year: String(i.year) })),
	);

	const fallback = <ModelCardSkeleton count={chunkSize} />;

	return (
		<>
			{result.items.map((item, index) => (
				<ModelCard
					item={item}
					imageUrl={images[index]!}
					CardTemplate={CardTemplate}
					MenuTemplate={MenuTemplate!}
					key={`${item.makeKey}-${item.modelKey}-${item.year}`}
				/>
			))}

			{!result.done &&
				(total >= pageSize && loadMore ? (
					<LoadMore action={loadMore} cursor={result.nextCursor} fallback={fallback} />
				) : (
					<Suspense fallback={fallback}>
						<ModelChunk {...props} cursor={result.nextCursor} found={total} />
					</Suspense>
				))}
		</>
	);
}
