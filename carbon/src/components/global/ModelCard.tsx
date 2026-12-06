import { SVGProps, FC, ComponentType } from 'react';
import { ModelCardShell } from './ModelCardShell';
import { Card } from '@/types/vehicles';

type SvgComponent = FC<SVGProps<SVGElement>>;

export type TemplateProps = { item: Card; imageUrl: string };

export type ModelCardProps = {
	item: Card;
	imageUrl: string;
	CardTemplate: ComponentType<TemplateProps>;
	MenuTemplate: ComponentType<TemplateProps>;
};

export const ModelCard = async ({ item, imageUrl, CardTemplate, MenuTemplate }: ModelCardProps) => {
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
			<ModelCardShell selector={<MenuTemplate item={item} imageUrl={imageUrl} />}>
				<CardTemplate item={item} imageUrl={imageUrl} />
			</ModelCardShell>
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
					<div className='bg-zinc-300 rounded-b-md rounded-tr-md shadow-2xl relative overflow-hidden flex-1'>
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
