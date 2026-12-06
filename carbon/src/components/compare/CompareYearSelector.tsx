'use client';

import { useCompareStore } from '@/stores/compare';
import { TemplateProps } from '../global/ModelCard';

export const CompareYearSelector = ({ item, imageUrl }: TemplateProps) => {
	const pick = useCompareStore((s) => s.pick);

	return (
		<div className='w-full h-full overflow-y-auto p-4'>
			<div className='grid grid-cols-4 gap-2'>
				{item.years.map((year) => (
					<button
						key={year}
						className='rounded-md sm:text-3xl bg-neutral-200/50 hover:bg-zinc-50 transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border'
						onClick={() =>
							pick({
								id: `${item.makeKey}_${item.modelKey}_${item.year}`,
								make: item.make,
								model: item.model,
								makeKey: item.makeKey,
								modelKey: item.modelKey,
								year,
								type: item.type,
								imageUrl,
							})
						}>
						{year}
					</button>
				))}
			</div>
		</div>
	);
};
