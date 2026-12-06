'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

type Props = {
	children: ReactNode; // server-rendered card content
	selector: ReactNode; // <BrowseYearSelector />
};

export const ModelCardShell = ({ children, selector }: Props) => {
	const [open, setOpen] = useState(false);

	const ref = useRef<HTMLDivElement>(null!);

	// Outside click: only listen while open
	useEffect(() => {
		if (!open) return;

		const onPointerDown = (e: PointerEvent) => {
			if (ref.current && !ref.current.contains(e.target as Node)) {
				setOpen(false);
			}
		};

		document.addEventListener('pointerdown', onPointerDown);
		return () => document.removeEventListener('pointerdown', onPointerDown);
	}, [open]);

	return (
		<div
			ref={ref}
			role='button'
			tabIndex={0}
			aria-expanded={open}
			onClick={() => setOpen((o) => !o)}
			onKeyDown={(e) => {
				if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
					e.preventDefault();
					setOpen((o) => !o);
				}
			}}
			className='bg-zinc-300 rounded-b-md rounded-tr-md shadow-2xl relative overflow-hidden flex-1 hover:bg-neutral-200 transition-colors duration-200 ease-in-out cursor-pointer'>
			<div className='md:flex flex-row h-full relative z-0'>
				{children}

				<div
					className={`absolute inset-0 w-full h-full backdrop-blur-xs transition-opacity duration-200 ease-in-out ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
					onClick={(e) => e.stopPropagation()}>
					{selector}
				</div>
			</div>
		</div>
	);
};
