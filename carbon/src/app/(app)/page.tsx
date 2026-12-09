import { HeroFeatured } from '@/components/hero/HeroFeatured';
import { mainstreamMakes } from '@/constants';
import Image from 'next/image';

export default async function Home() {
	return (
		<main className='w-full min-h-[calc(100svh-4rem)] flex flex-col'>
			<HeroFeatured />
			<div className='flex flex-col'>
				<h1 className='md:text-5xl text-3xl text-center p-8 font-extralight'>
					<span className='font-staatliches'>carbon</span> is where{' '}
					<span className='italic'>you</span> will find your dream ride.
				</h1>
				<p></p>
				<div className='grid gap-8 grid-cols-5 p-8 relative'>
					<div className='absolute inset-0 -z-10 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
					{mainstreamMakes.map((m) => (
						<div key={m} className='w-full flex justify-center items-center opacity-50'>
							<Image
								src={`/brands/${m.toLowerCase().replace(' ', '')}.svg`}
								alt={m}
								width={64}
								height={64}
							/>
						</div>
					))}
					<p className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 md:text-3xl text-center'>
						<span className='font-bold md:text-5xl text-3xl'>We house 10+ mainstream brands.</span>
						<br />
						You are sure to find something for yourself.
					</p>
				</div>
			</div>
		</main>
	);
}
