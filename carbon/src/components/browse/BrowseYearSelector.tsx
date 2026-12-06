'use client';

import { Card } from '@/types/vehicles';
import Link from 'next/link';

type BrowseYearSelectorProps = {
	item: Card;
};

export const BrowseYearSelector = ({ item }: BrowseYearSelectorProps) => {
	return (
		<div className='w-full h-full overflow-y-auto p-4'>
			<div className='grid grid-cols-4 gap-2'>
				{item.years.map((year) => (
					<Link
						href={`/item/${item.makeKey}_${item.modelKey}_${year}`}
						key={`${item.makeKey}-${item.modelKey}-${year}`}
						className='rounded-md sm:text-3xl bg-neutral-200/50 hover:bg-zinc-50 transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border'>
						{year}
					</Link>
				))}
			</div>
		</div>
	);
};
