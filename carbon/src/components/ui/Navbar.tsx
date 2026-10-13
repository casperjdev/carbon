import Link from 'next/link';
import { Logo } from './Logo';
import { Sidebar } from './Sidebar';
import { Profile } from './Profile';

export const Navbar = () => {
	return (
		<nav className='sticky inset-0 h-16 lg:px-16 px-4 flex flex-row items-center justify-between bg-neutral-200 text-zinc-800'>
			<Sidebar />
			<Link
				href='/'
				className='w-max flex flex-row justify-center items-center gap-2 absolute left-0 right-0 mx-auto'>
				<Logo size={32} />
				<span className='font-staatliches text-3xl'>carbon</span>
			</Link>
			<Profile />
		</nav>
	);
};
