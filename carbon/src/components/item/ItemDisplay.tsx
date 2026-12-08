import { fetchMotorcycleImage } from '@/lib/vehicles-images';
import { MotorcycleDetails } from '@/types/vehicles';
import Image from 'next/image';
import React from 'react';
import { Button } from '../ui/Button';
import { SvgComponent } from '@/types';
import Link from 'next/link';

// tutej do tego buttona poprostu wsadzic go w <form> ktory wywoluje akcje addFavourite / removeFavourite z /actions/user.ts
// sugeruj sie np. AccountSignOut.tsx lub innymi
// i pamietaj zeby sprawdzic czy faktycznie wysyła do bd
// i nie komplikujmy bez sensu

// i tutej rowniez na poczatku powinienes dodac do ostatnich za pomoca addRecent, w tym samym miejscu jest

export const ItemDisplay = async ({ item }: { item: MotorcycleDetails }) => {
	const imageUrl = await fetchMotorcycleImage(item.makeKey, item.modelKey, String(item.year));

	const { default: BrandLogo } = (await import(`@/assets/brands/${item?.makeKey}.svg`)) as {
		default: SvgComponent;
	};

	return (
		<div className='w-full h-[calc(100svh-4rem)] overflow-hidden flex-col relative grid place-items-center'>
			<Image
				src={imageUrl!}
				width={512}
				height={512}
				alt={`${item.makeKey!}-${item.modelKey}-image`}
				className='w-2/3 h-2/3 object-contain object-center'
			/>
			<BrandLogo className='h-full w-1/2 scale-150 -z-10 absolute lg:left-0 opacity-15' />
			<span className='absolute md:top-0 top-16 md:right-0 text-end max-md:px-8'>
				<h2 className='font-extralight md:text-9xl sm:text-7xl text-5xl leading-[0.75] uppercase max-md:text-center'>
					{item.make}
				</h2>
				<h2 className='font-staatliches md:text-9xl sm:text-7xl text-5xl leading-[0.75] max-md:text-center'>
					{`${item.model} ${item.year}`}
				</h2>
				<h2 className='font-staatliches text-zinc-600 md:text-9xl sm:text-7xl text-5xl leading-[0.75] max-md:text-center'>
					{item.specs.type}
				</h2>
			</span>
			<span className='absolute bottom-16 flex flex-col gap-2 justify-center items-center'>
				<div className=' flex flex-wrap justify-center items-center px-8 gap-2'>
					{item.years.map((y) => (
						<React.Fragment key={`${item.makeKey}_${item.modelKey}_${y}`}>
							{y !== item.year ? (
								<Link
									href={`/item/${item.makeKey}_${item.modelKey}_${y}`}
									className={`rounded-md sm:text-3xl bg-neutral-200/50 hover:bg-zinc-50 transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border border-zinc-800`}>
									{y}
								</Link>
							) : (
								<span
									className={`rounded-md sm:text-3xl bg-zinc-800 text-zinc-50 transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border border-zinc-800`}>
									{y}
								</span>
							)}
						</React.Fragment>
					))}
				</div>
				<div className='flex md:flex-row flex-col justify-center items-center px-8 gap-2'>
					<Button>Add to Favourites</Button>
					<Link href={`/compare?m=${item.makeKey}_${item.modelKey}_${item.year}`}>
						<Button variant='clear'>Compare with another model</Button>
					</Link>
				</div>
			</span>
		</div>
	);
};
