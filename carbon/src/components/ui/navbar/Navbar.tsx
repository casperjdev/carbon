import Link from 'next/link';
import { Logo } from '../Logo';
import { Sidebar } from '../navbar/Sidebar';
import { Profile } from './Profile';
import { getUser } from '@/lib/auth';
import { getAllMotoTypes, getAllMotoYears } from '@/lib/vehicles';
import { mainstreamMakes } from '@/constants';
import { Spinner } from '../Spinner';

export const Navbar = async () => {
	const { data } = await getUser();

	const brands = mainstreamMakes;
	const types = await getAllMotoTypes();
	const years = await getAllMotoYears();

	const items = {
		brands: brands.sort(),
		types: types.map((i) => i.type),
		years: years.map((i) => String(i.year)),
	};

	return (
		<nav className='sticky z-500 inset-0 h-16 w-full bg-neutral-200 text-zinc-800'>
			<div className='w-full h-full max-w-7xl mx-auto lg:px-16 px-4 flex flex-row items-center justify-between'>
				<Sidebar user={data.user} items={items} />
				<Link
					href='/'
					className='w-max md:flex hidden flex-row justify-center items-center gap-2 absolute left-0 right-0 mx-auto'>
					<Logo size={32} />
					<span className='font-staatliches text-3xl'>carbon</span>
				</Link>
				<Profile user={data.user} />
			</div>
		</nav>
	);
};
