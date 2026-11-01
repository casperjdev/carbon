'use client';

import { Filters, MakesList, TypesList, YearsList } from '@/lib/vehicles';
import { normalizeName, has } from '@/utils';
import { usePathname, useRouter } from 'next/navigation';
import React, { useTransition } from 'react';

export type BrowseFiltersProps = {
	makes: MakesList;
	types: TypesList;
	years: YearsList;
	filters: Filters;
};

export function BrowseFilters({ makes, types, years, filters }: BrowseFiltersProps) {
	const router = useRouter();
	const pathname = usePathname();
	const [, startTransition] = useTransition();

	return (
		<form
			onChange={(e) => {
				const params = new URLSearchParams();

				for (const [key, value] of new FormData(e.currentTarget)) {
					if (typeof value === 'string') params.append(key, value);
				}

				const query = params.toString();

				startTransition(() => {
					router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
				});
			}}>
			<div className='py-8 flex flex-col'>
				<h2 className='font-staatliches text-3xl'>Brand</h2>
				{makes.map((i) => (
					<label key={`make-${i.make_key}`} className='ml-2 flex items-center gap-2 text-zinc-600'>
						<input
							type='checkbox'
							name='make'
							value={normalizeName(i.make)}
							defaultChecked={has(filters.makes, i.make)}
						/>
						{i.make}
					</label>
				))}

				<h2 className='font-staatliches text-3xl'>Type</h2>
				{types.map((i) => (
					<label key={`type-${i.type}`} className='ml-2 flex items-center gap-2 text-zinc-600'>
						<input
							type='checkbox'
							name='type'
							value={normalizeName(i.type)}
							defaultChecked={has(filters.types, i.type)}
						/>
						{i.type}
					</label>
				))}

				<h2 className='font-staatliches text-3xl'>Year</h2>
				{years.map((i) => (
					<label key={`year-${i.year}`} className='ml-2 flex items-center gap-2 text-zinc-600'>
						<input
							type='checkbox'
							name='year'
							value={normalizeName(i.year)}
							defaultChecked={has(filters.years, i.year)}
						/>
						{i.year}
					</label>
				))}
			</div>
		</form>
	);
}
