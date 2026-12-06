import { mainstreamMakes } from '@/constants';
import { toArray, normalizeName } from '@/utils';
import { Suspense } from 'react';
import { ModelCardSkeleton } from '../global/ModelCard';
import { ModelChunk } from '../global/ModelChunk';
import { itemConfig } from './config';
import { MotorcycleDetails } from '@/types/vehicles';

export const ItemReccomended = ({ item }: { item: MotorcycleDetails }) => {
	return (
		<>
			<h1 className='md:text-5xl text-3xl font-staatliches text-center p-8'>
				Reccomended based on your search
			</h1>
			<div className='flex-5 grid 2xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-2 lg:px-8 px-2 py-8'>
				<Suspense fallback={<ModelCardSkeleton count={3} />}>
					<ModelChunk
						filters={{
							makes: [
								...new Set(
									toArray(String(item.makeKey)).flatMap((value: string) => {
										const key = normalizeName(value);
										const match = mainstreamMakes.find((m) => normalizeName(m) === key);
										return match ? [match] : [];
									}),
								),
							],
						}}
						config={itemConfig}
					/>
				</Suspense>

				<Suspense fallback={<ModelCardSkeleton count={3} />}>
					<ModelChunk
						filters={{
							types: [
								...new Set(
									toArray(String(item.specs.type))
										.map((t) => t.slice(0, 40).trim())
										.filter(Boolean),
								),
							],
						}}
						config={itemConfig}
					/>
				</Suspense>

				<Suspense fallback={<ModelCardSkeleton count={3} />}>
					<ModelChunk
						filters={{
							years: [
								...new Set(
									toArray(String(item.year))
										.map(Number)
										.filter((y) => Number.isInteger(y) && y >= 1950 && y <= 2030),
								),
							],
						}}
						config={itemConfig}
					/>
				</Suspense>
			</div>
		</>
	);
};
