import { Card, MotorcycleDetails } from '@/types/vehicles';
import { SvgComponent } from '@/types';
import Link from 'next/link';

export const HomeCard = async ({ item }: { item: MotorcycleDetails }) => {
	const brand = item.makeKey;
	const { default: BrandLogo } = (await import(`@/assets/brands/${brand}.svg`)) as {
		default: SvgComponent;
	};

	return (
		<Link
			href={`/item/${item.makeKey}_${item.modelKey}_${item.year}`}
			className='flex flex-col h-64'>
			<div className='text-zinc-50 font-bold text-xs flex flex-row'>
				<span className='bg-zinc-800 rounded-tl-md p-1 flex flex-row gap-1'>
					<BrandLogo className='size-4' />
					{item.make}
				</span>
				<span className='bg-zinc-600 p-1 rounded-tr-md flex flex-row gap-1'>
					{item.specs.type?.toUpperCase()}
				</span>
			</div>
			<div
				role='button'
				tabIndex={0}
				className='bg-zinc-300 rounded-b-md rounded-tr-md shadow-2xl relative overflow-hidden flex-1 hover:bg-neutral-200 transition-colors duration-200 ease-in-out cursor-pointer'>
				<div className='flex justify-center items-center absolute z-10 inset-0 max-md:size-full w-1/2'>
					<BrandLogo className='size-16' />
				</div>
				<div className='p-2 h-full w-max ml-auto text-end bg-linear-90 from-0% from-transparent to-100% to-zinc-50'>
					<h2 className='font-extralight md:text-3xl '>{item.make.toUpperCase()}</h2>
					<h2 className='font-staatliches md:text-5xl text-3xl'>{item.model}</h2>
					<p className='text-zinc-600'>{item.year}</p>
				</div>
			</div>
		</Link>
	);
};
