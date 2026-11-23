import { Card } from '@/lib/vehicles';
import { SVGProps, FC } from 'react';
import Image from 'next/image';

type SvgComponent = FC<SVGProps<SVGElement>>;

type ModelCardProps = {
	item: Card;
	imageUrl: string;
};

export const ModelCard = async ({ item, imageUrl }: ModelCardProps) => {
	const brand = item.makeKey;
	const { default: BrandLogo } = (await import(`@/assets/brands/${brand}.svg`)) as {
		default: SvgComponent;
	};

	return (
		<div className='flex flex-col h-64'>
			<div className='text-zinc-50 font-bold text-xs flex flex-row'>
				<span className='bg-zinc-800 rounded-tl-md p-1 flex flex-row gap-1'>
					<BrandLogo className='size-4' />
					{item.make}
				</span>
				<span className='bg-zinc-600 p-1 rounded-tr-md flex flex-row gap-1'>
					{item.type.toUpperCase()}
				</span>
			</div>
			<div className='bg-zinc-50 rounded-b-md rounded-tr-md shadow-2xl relative overflow-hidden flex-1 hover:bg-neutral-200 transition-colors duration-200 ease-in-out cursor-pointer'>
				<div className='md:flex flex-row h-full relative z-0'>
					<div className='md:flex-1 flex justify-center items-center md:static absolute -z-10 inset-0 max-md:size-full'>
						<Image
							src={imageUrl}
							width={512}
							height={512}
							alt={`${item.makeKey}-${item.modelKey}-image`}
							className='w-full h-full object-contain object-center'
						/>
					</div>
					<div className='flex-1 p-2 h-full max-md:w-max ml-auto text-end max-md:bg-linear-90 from-0% from-transparent to-100% to-zinc-50'>
						<h2 className='font-bold'>{item.make}</h2>
						<h2 className='font-staatliches text-3xl'>{item.model}</h2>
						<p className='text-zinc-600'>Latest release: {item.year}</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export const ModelCardSkeleton = ({ count }: { count: number }) => {
	return (
		<>
			{[...Array(count).keys()].map((i) => (
				<div className='flex flex-col h-64' key={`skeleton-${i}`}>
					<div className='text-zinc-50 font-bold text-xs flex flex-row'>
						<span className='bg-zinc-800 p-1 w-12 h-6 rounded-tl-md flex flex-row gap-1'></span>
						<span className='bg-zinc-600 p-1 w-12 h-6 rounded-tr-md flex flex-row gap-1'></span>
					</div>
					<div className='bg-zinc-50 rounded-b-md rounded-tr-md shadow-2xl relative overflow-hidden flex-1'>
						<div className='md:flex flex-row h-full'>
							<div className='md:flex-1 flex justify-center items-center md:static absolute max-md:size-full bg-neutral-200 animate-pulse'></div>
							<div className='flex-1 p-2 h-full text-end'>
								<div className='h-6 bg-neutral-200 animate-pulse rounded-md' />
								<div className='h-9 bg-neutral-200 animate-pulse rounded-md' />
								<div className='h-6 bg-neutral-200 animate-pulse rounded-md' />
							</div>
						</div>
					</div>
				</div>
			))}
		</>
	);
};
