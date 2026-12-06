import { Picked, useCompareStore } from '@/stores/compare';
import { SvgComponent } from '@/types';
import Image from 'next/image';

export const CompareSlots = ({ picked }: { picked: Picked[] }) => {
	const remove = useCompareStore((s) => s.remove);

	return (
		<div className='h-[calc((100svh-4rem)/2)] flex flex-row divide-x divide-zinc-800'>
			{picked.map((m, i) => {
				return (
					<div
						key={`compare-${m.modelKey}-${m.year}`}
						className='flex-1 relative grid place-items-center overflow-hidden'>
						<Image
							src={m.imageUrl!}
							width={512}
							height={512}
							alt={`${m?.makeKey!}-${m?.modelKey}-image`}
							className='w-2/3 h-2/3 object-contain object-center'
						/>
						<Image
							src={`/brands/${m.makeKey}.svg`}
							alt=''
							aria-hidden
							width={512}
							height={512}
							className={`h-full w-1/2 scale-150 object-contain object-center -z-10 absolute ${i == 0 ? 'lg:right-0' : 'lg:left-0'} opacity-15`}
						/>
						<span
							className={`absolute md:top-0 top-16 ${i == 0 ? 'md:right-0 text-end' : 'md:left-0 text-start'} max-md:px-8`}>
							<h2 className='font-extralight md:text-5xl text-3xl leading-[0.75] uppercase max-md:text-center'>
								{m?.make}
							</h2>
							<h2 className='font-staatliches md:text-5xl text-3xl leading-[0.75] max-md:text-center'>
								{`${m?.model} ${m?.year}`}
							</h2>
							<h2 className='font-staatliches text-zinc-600 md:text-5xl text-3xl leading-[0.75] max-md:text-center'>
								{m?.type}
							</h2>
						</span>
					</div>
				);
			})}
			{picked.length < 1 && (
				<div className='flex-1 relative max-md:px-8 grid place-items-center md:text-3xl font-bold text-zinc-600'>
					Select a motorcycle...
				</div>
			)}
			{picked.length < 2 && (
				<div className='flex-1 relative max-md:px-8 grid place-items-center md:text-3xl font-bold text-zinc-600'>
					Select a motorcycle...
				</div>
			)}
		</div>
	);
};
