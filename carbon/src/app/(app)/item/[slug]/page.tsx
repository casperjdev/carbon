import { ModelCardSkeleton } from '@/components/browse/ModelCard';
import { ModelChunk } from '@/components/browse/ModelChunk';
import { Button } from '@/components/ui/Button';
import { mainstreamMakes, specGroups } from '@/constants';
import { getSingleMotorcycle } from '@/lib/vehicles';
import { fetchMotorcycleImage } from '@/lib/vehicles-images';
import { normalizeName, toArray } from '@/utils';
import Image from 'next/image';
import Link from 'next/link';
import React, { FC, SVGProps } from 'react';
import { Suspense } from 'react';

type SvgComponent = FC<SVGProps<SVGElement>>;

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;

	const model = await getSingleMotorcycle(
		slug.split('_')[0],
		slug.split('_')[1],
		Number(slug.split('_')[2]),
	);

	const imageUrl = await fetchMotorcycleImage(
		model?.makeKey!,
		model?.modelKey!,
		slug.split('_')[2],
	);

	const { default: BrandLogo } = (await import(`@/assets/brands/${model?.makeKey}.svg`)) as {
		default: SvgComponent;
	};

	const fullSpecs = model?.specs;

	return (
		<main className='flex flex-col'>
			<div className='w-full h-[calc(100svh-4rem)] overflow-hidden flex-col relative grid place-items-center'>
				<Image
					src={imageUrl!}
					width={512}
					height={512}
					alt={`${model?.makeKey!}-${model?.modelKey}-image`}
					className='w-2/3 h-2/3 object-contain object-center'
				/>
				<BrandLogo className='h-full w-1/2 scale-150 -z-10 absolute lg:left-0 opacity-15' />
				<span className='absolute md:top-0 top-16 md:right-0 text-end max-md:px-8'>
					<h2 className='font-extralight md:text-9xl sm:text-7xl text-5xl leading-[0.75] uppercase max-md:text-center'>
						{model?.make}
					</h2>
					<h2 className='font-staatliches md:text-9xl sm:text-7xl text-5xl leading-[0.75] max-md:text-center'>
						{`${model?.model} ${model?.year}`}
					</h2>
					<h2 className='font-staatliches text-zinc-600 md:text-9xl sm:text-7xl text-5xl leading-[0.75] max-md:text-center'>
						{model?.specs.type}
					</h2>
				</span>
				<span className='absolute bottom-16 flex flex-col gap-2 justify-center items-center'>
					<div className=' flex flex-wrap justify-center items-center px-8 gap-2'>
						{model?.years.map((y) => (
							<React.Fragment key={`${model.makeKey}_${model.modelKey}_${y}`}>
								{y !== model.year ? (
									<Link
										href={`/item/${model.makeKey}_${model.modelKey}_${y}`}
										className={`rounded-md sm:text-3xl bg-neutral-200/50 hover:bg-zinc-50 transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border`}>
										{y}
									</Link>
								) : (
									<span
										className={`rounded-md sm:text-3xl bg-zinc-800 text-zinc-50 transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border`}>
										{y}
									</span>
								)}
							</React.Fragment>
						))}
					</div>
					<Button>Add to Favourites</Button>
				</span>
			</div>
			<div className='relative w-full grid 2xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-8 lg:px-8 px-2 py-8'>
				<div className='absolute inset-0 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
				{specGroups.map((item, i) => (
					<div key={i}>
						<h1 className='font-extralight md:text-5xl text-3xl uppercase'>{item.title}</h1>
						{item.fields.map((field, i) => (
							<p
								key={`${model?.makeKey}-${model?.modelKey}-${model?.year}-specs-${i}`}
								className='font-bold font-staatliches'>
								{field.label}:{' '}
								<span className='font-inter font-normal'>
									{fullSpecs![field.key] ? String(fullSpecs![field.key]) : 'Not Provided'}
								</span>
							</p>
						))}
					</div>
				))}
			</div>
			<h1 className='md:text-5xl text-3xl font-staatliches text-center p-8'>
				Reccomended based on your search
			</h1>
			<div className='flex-5 grid 2xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-2 lg:px-8 px-2 py-8'>
				<Suspense fallback={<ModelCardSkeleton count={3} />}>
					<ModelChunk
						infinite={false}
						filters={{
							makes: [
								...new Set(
									toArray(String(model?.makeKey!)).flatMap((value: string) => {
										const key = normalizeName(value);
										const match = mainstreamMakes.find((m) => normalizeName(m) === key);
										return match ? [match] : [];
									}),
								),
							],
						}}
						chunkSize={3}
						pageSize={3}
					/>
				</Suspense>

				<Suspense fallback={<ModelCardSkeleton count={3} />}>
					<ModelChunk
						infinite={false}
						filters={{
							types: [
								...new Set(
									toArray(String(model?.specs.type))
										.map((t) => t.slice(0, 40).trim())
										.filter(Boolean),
								),
							],
						}}
						chunkSize={3}
						pageSize={3}
					/>
				</Suspense>

				<Suspense fallback={<ModelCardSkeleton count={3} />}>
					<ModelChunk
						infinite={false}
						filters={{
							years: [
								...new Set(
									toArray(String(model?.year))
										.map(Number)
										.filter((y) => Number.isInteger(y) && y >= 1950 && y <= 2030),
								),
							],
						}}
						chunkSize={3}
						pageSize={3}
					/>
				</Suspense>
			</div>
		</main>
	);
}
