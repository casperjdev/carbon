'use client';

import { Filter, X } from 'lucide-react';
import { BrowseFilters, BrowseFiltersProps } from './BrowseFilters';
import { useEffect, useRef, useState } from 'react';

export const BrowseSidebar = ({ makes, types, years, filters }: BrowseFiltersProps) => {
	const [open, setOpen] = useState(false);
	const sidebar = useRef<HTMLDivElement>(null!);

	useEffect(() => {
		if (!open) return;

		const onFocusIn = (e: FocusEvent) => {
			if (!sidebar.current?.contains(e.target as Node)) setOpen(false);
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setOpen(false);
		};

		document.addEventListener('focusin', onFocusIn);
		document.addEventListener('keydown', onKeyDown);
		return () => {
			document.removeEventListener('focusin', onFocusIn);
			document.removeEventListener('keydown', onKeyDown);
		};
	}, [open]);

	useEffect(() => {
		if (!open) return;

		const original = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		return () => {
			document.body.style.overflow = original;
		};
	}, [open]);

	return (
		<>
			<aside className='lg:block hidden flex-1 sticky top-16 bottom-0 self-start h-svh max-h-[calc(100svh-4rem)] overflow-y-auto px-8'>
				<BrowseFilters {...{ makes, types, years, filters }} />
			</aside>

			<div className='lg:hidden block'>
				<span
					className='fixed top-32 right-0 bg-neutral-200 shadow-2xl p-2 z-400 cursor-pointer rounded-l-md border-zinc-600 border-y border-l'
					onClick={() => setOpen(true)}>
					<Filter size={32} />
				</span>
				<div
					ref={sidebar}
					className={`fixed z-400 bottom-0 w-svw h-[calc(100svh-4rem)] bg-zinc-200/50 overflow-y-auto p-4 ${open ? 'pointer-events-auto opacity-100 backdrop-blur-sm' : 'pointer-events-none opacity-0 backdrop-blur-none'} transition-[background-color,backdrop-filter,opacity] duration-200 ease-in-out`}>
					<h1 className='text-5xl font-staatliches'>Filters</h1>
					<BrowseFilters {...{ makes, types, years, filters }} />
					<span className='absolute right-4 top-4 cursor-pointer' onClick={() => setOpen(false)}>
						<X size={32} />
					</span>
				</div>
			</div>
		</>
	);
};
