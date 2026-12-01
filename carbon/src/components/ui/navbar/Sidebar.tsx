'use client';

import { User } from '@supabase/supabase-js';
import { ArrowLeft, ArrowRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { SidebarItem } from './SidebarItem';
import { sidebarLinks, sidebarMenus, sidebarProtectedLinks } from '@/constants';
import { Button } from '../Button';
import { Logo } from '../Logo';
import { normalizeName } from '@/utils';

type SidebarProps = {
	user: User | null;
	items: {
		brands: string[];
		types: string[];
		years: string[];
	};
};

type SidebarDropdownState = {
	open: boolean;
	menu: 'brands' | 'types' | 'years' | null;
};

export const Sidebar = ({ user, items }: SidebarProps) => {
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const sidebar = useRef<HTMLElement>(null!);
	const [open, setOpen] = useState(false);
	const [dropdown, setDropdown] = useState<SidebarDropdownState>({
		open: false,
		menu: 'brands',
	});

	function resetAll() {
		setOpen(false);
		setDropdown({ open: false, menu: 'brands' });
	}

	useEffect(() => {
		resetAll();
	}, [pathname, searchParams]);

	useEffect(() => {
		if (!open) return;

		const onFocusIn = (e: FocusEvent) => {
			if (!sidebar.current?.contains(e.target as Node)) resetAll();
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') resetAll();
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
			<span className='flex flex-row gap-2'>
				<Link href='/' className='w-max block md:hidden'>
					<Logo size={32} />
				</Link>
				<Menu size={32} onClick={() => setOpen(true)} className='cursor-pointer' />
			</span>
			<div
				className={`fixed z-400 inset-0 w-svw h-svh ${open ? 'pointer-events-auto bg-zinc-200/50 backdrop-blur-sm' : 'pointer-events-none bg-zinc-200/0 backdrop-blur-none'} transition-[background-color,backdrop-filter] duration-200 ease-in-out`}></div>
			<aside
				ref={sidebar}
				className={`fixed inset-0 md:w-lg w-full h-svh py-16 overflow-x-hidden z-500 bg-neutral-200 transition-transform ease-in-out duration-200 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
				<Logo
					color='currentColor'
					className='w-full h-full absolute inset-0 opacity-50 text-zinc-50 -z-10'
				/>
				<X
					size={32}
					className='cursor-pointer absolute top-4 right-4'
					onClick={() => {
						setOpen(false);
						setDropdown((prev) => ({ ...prev, open: false }));
					}}
				/>
				<div className='w-full h-full overflow-x-hidden'>
					<div
						className={`flex flex-row w-[200%] h-full ${dropdown.open && '-translate-x-1/2'} transition-transform duration-200 ease-in-out`}>
						<div className='flex flex-col gap-8 flex-1'>
							<div className='flex flex-col'>
								<Link
									href={'/browse'}
									className='mb-2 flex flex-row items-center gap-1 text-xl cursor-pointer transition-all duration-100 ease-in-out hover:translate-x-4 hover:opacity-50 lg:px-16 px-4 hover:font-bold'>
									Browse all motorcycles <ArrowRight size={16} />
								</Link>
								{sidebarMenus.map((item) => (
									<SidebarItem
										key={item.name}
										onClick={() => setDropdown({ open: true, menu: item.name })}>
										{item.name}
									</SidebarItem>
								))}
								{sidebarLinks.map((item) => (
									<SidebarItem href={`/${item}`} key={item}>
										{item}
									</SidebarItem>
								))}
							</div>

							{user ? (
								<div className='flex flex-col'>
									{sidebarProtectedLinks.map((item) => (
										<SidebarItem href={`/${item}`} key={item}>
											{item}
										</SidebarItem>
									))}
								</div>
							) : (
								<div className='flex flex-col items-center justify-center gap-8 lg:px-16 px-4'>
									<h1 className='text-xl text-center'>
										Join <span className='font-bold'>carbon</span> for free to enhance your browsing
										experience
									</h1>
									<div className='flex flex-row gap-2 justify-center items-center'>
										<Link href={'/login'}>
											<Button>Sign in</Button>
										</Link>
										<Link href={'/register'}>
											<Button variant='clear'>Sign Up</Button>
										</Link>
									</div>
								</div>
							)}
						</div>
						<div className='flex flex-col flex-1 min-h-0'>
							<span
								onClick={() => setDropdown((prev) => ({ ...prev, open: false }))}
								className='mb-2 flex flex-row items-center gap-1 text-xl cursor-pointer transition-all duration-100 ease-in-out hover:translate-x-4 hover:opacity-50 lg:px-16 px-4 hover:font-bold'>
								<ArrowLeft size={16} /> Back
							</span>
							<div className='flex flex-col overflow-x-hidden overflow-y-scroll min-h-0 flex-1'>
								{dropdown.menu &&
									items[dropdown.menu].map((value) => (
										<SidebarItem
											key={value}
											href={`/browse?${sidebarMenus.find((i) => i.name === dropdown.menu)?.slug}=${encodeURIComponent(normalizeName(value))}`}>
											{value}
										</SidebarItem>
									))}
							</div>
						</div>
					</div>
				</div>
			</aside>
		</>
	);
};
