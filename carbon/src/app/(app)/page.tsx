import { HeroFeatured } from '@/components/hero/HeroFeatured';
import { Button } from '@/components/ui/Button';
import { mainstreamMakes } from '@/constants';
import { normalizeName } from '@/utils';
import Image from 'next/image';
import Link from 'next/link';

export default async function Home() {
	return (
		<main className='w-full min-h-[calc(100svh-4rem)] flex flex-col'>
			<HeroFeatured />
			<div className='flex flex-col'>
				<h1 className='md:text-5xl text-3xl text-center p-8 font-bold'>
					<span className='font-staatliches'>carbon</span> is where{' '}
					<span className='italic'>you</span> will find your dream ride.
				</h1>
				<p></p>
				<div className='grid gap-8 grid-cols-5 p-8 relative min-h-64'>
					<Image
						src={'/pictures/banners/1.jpg'}
						alt={'moto'}
						className='absolute inset-0 w-full h-full object-center object-cover opacity-10'
						width={1024}
						height={1024}
					/>
					<div className='absolute inset-0 -z-10 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
					{mainstreamMakes.map((m) => (
						<div key={m} className='w-full flex justify-center items-center opacity-25'>
							<Image src={`/brands/${normalizeName(m)}.svg`} alt={m} width={64} height={64} />
						</div>
					))}
					<p className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 md:text-3xl text-center'>
						<span className='font-bold md:text-5xl text-3xl'>We house 10+ mainstream brands.</span>
						<br />
						You are sure to find something for yourself.
					</p>
				</div>
				<div className='relative flex md:flex-row flex-col max-md:gap-8 bg-zinc-800 text-zinc-50 p-8 xl:px-32 items-center'>
					<Image
						src={'/pictures/banners/4.jpg'}
						alt={'moto'}
						className='absolute inset-0 w-full h-full object-center object-cover opacity-10 pointer-events-none'
						width={1024}
						height={1024}
					/>
					<div className='flex-2 flex flex-col gap-8 md:text-5xl text-3xl font-extralight'>
						<p>
							<span className='font-staatliches'>15</span> top brands.
						</p>
						<p>
							<span className='font-staatliches'>17</span> specialized variants.
						</p>
						<p>
							<span className='font-staatliches'>50+</span> years of data coverage.
						</p>
					</div>
					<div className='flex-3 md:text-3xl font-extralight'>
						<p>
							With our easy to use{' '}
							<Link href={'/browse'} className='underline font-bold'>
								browsing
							</Link>{' '}
							and{' '}
							<Link href={'/compare'} className='underline font-bold'>
								comparsion
							</Link>{' '}
							tools you can decide on a purchase, research specifications, or just go window
							shopping - <span className='font-black'>your call.</span>.
						</p>
					</div>
				</div>
				<div className='relative flex flex-col justify-center items-center p-8 gap-8 min-h-192 text-zinc-50'>
					<Image
						src={'/pictures/banners/3.jpg'}
						alt={'moto'}
						className='absolute inset-0 w-full h-full object-center object-cover -z-10'
						width={1024}
						height={1024}
					/>
					<div className='absolute inset-0 bg-zinc-800/75 -z-5'></div>
					<h1 className='md:text-5xl text-3xl font-black text-zinc-50'>Let's get started!</h1>
					<p className='md:text-3xl'>
						Discover the amazing world of motorcycles with{' '}
						<span className='font-staatliches'>CARBON</span>
					</p>
					<div className='flex flex-row gap-2 text-zinc-50'>
						<Link href={'/login'}>
							<Button>Sign in</Button>
						</Link>
						<Link href={'/register'}>
							<Button className='bg-zinc-50! text-zinc-800! hover:bg-neutral-200!'>Sign Up</Button>
						</Link>
					</div>
				</div>
			</div>
		</main>
	);
}
