'use client';

import { Filters } from '@/types/filters';
import { MakeEntry, TypeEntry, YearEntry } from '@/types/vehicles';
import { normalizeName, has } from '@/utils';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useRef, useTransition } from 'react';
import { TextBox } from '../ui/TextBox';

export type BrowseFiltersProps = {
	makes: MakeEntry[];
	types: TypeEntry[];
	years: YearEntry[];
	filters: Filters;
};

export function BrowseFilters({ makes, types, years, filters }: BrowseFiltersProps) {
	const router = useRouter();
	const pathname = usePathname();
	const [, startTransition] = useTransition();
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(() => () => clearTimeout(timer.current), []);

	const submit = (form: HTMLFormElement) => {
		const params = new URLSearchParams();

		for (const [key, value] of new FormData(form)) {
			if (typeof value === 'string' && value.trim() !== '') params.append(key, value.trim());
		}

		const query = params.toString();

		startTransition(() => {
			router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
		});
	};

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				clearTimeout(timer.current);
				submit(e.currentTarget);
			}}
			onChange={(e) => {
				const form = e.currentTarget;
				const isText = e.target.type === 'search';

				clearTimeout(timer.current);

				if (isText) {
					timer.current = setTimeout(() => submit(form), 300);
				} else {
					submit(form);
				}
			}}>
			<div className='py-8 flex flex-col'>
				<TextBox type='search' name='q' defaultValue={filters.q} placeholder='Search models...' />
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
