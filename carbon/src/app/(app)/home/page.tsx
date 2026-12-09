import { browseConfig } from '@/components/browse/config';
import { ModelCard, ModelCardSkeleton } from '@/components/global/ModelCard';
import { ModelChunk } from '@/components/global/ModelChunk';
import { homeConfig } from '@/components/home/config';
import { HomeCard } from '@/components/home/HomeCard';
import { itemConfig } from '@/components/item/config';
import { mainstreamMakes } from '@/constants';
import { requireUser } from '@/lib/auth';
import { getFavorites, getPreferences, getRecent } from '@/lib/user';
import { getSingleMotorcycle } from '@/lib/vehicles';
import { Filters } from '@/types/filters';
import { toArray, normalizeName } from '@/utils';
import { Suspense } from 'react';

export default async function Page() {
	const user = await requireUser();

	const recent = await getRecent();
	const favourites = await getFavorites();

	const recentBikes = await Promise.all(
		recent.slice(0, 6).map(async (r) => {
			const b = await getSingleMotorcycle(r.make_key, r.model_key, r.year);
			return b;
		}),
	);

	const favouriteBikes = await Promise.all(
		favourites.slice(0, 6).map(async (r) => {
			const b = await getSingleMotorcycle(r.make_key, r.model_key, r.year);
			return b;
		}),
	);

	const preferences = await getPreferences();

	return (
		<main className='w-full min-h-[calc(100svh-4rem)] flex flex-col relative py-16 px-4 gap-8'>
			<div className='absolute inset-0 -z-10 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
			<h1 className='font-staatliches absolute top-0 left-0 xl:leading-52 md:leading-27 leading-13 xl:text-[16rem] md:text-[8rem] text-[4rem] opacity-15 w-full'>
				HOME
			</h1>
			<div className='lg:px-8 px-2 py-8 flex flex-col gap-8'>
				<h1 className='md:text-5xl text-3xl uppercase font-extralight'>
					Welcome back, {user.user_metadata.display_name}!
				</h1>
				<div className='flex xl:flex-row flex-col gap-8'>
					<div className='flex-1'>
						<h2 className='font-staatliches text-3xl'>RECENT</h2>
						<div className='grid md:grid-cols-2 grid-cols-1 gap-2'>
							{recentBikes.map((r) => (
								<HomeCard key={`${r?.modelKey}-${new Date().toISOString()}`} item={r!} />
							))}
						</div>
					</div>
					<div className='flex-1'>
						<h2 className='font-staatliches text-3xl'>FAVOURITES</h2>
						<div className='grid md:grid-cols-2 grid-cols-1 gap-2'>
							{favouriteBikes.map((r) => (
								<HomeCard key={`${r?.modelKey}-${new Date().toISOString()}`} item={r!} />
							))}
						</div>
					</div>
				</div>
			</div>
			<h2 className='font-staatliches text-3xl text-center'>RECCOMENDED FOR YOU</h2>
			<div className='grid 2xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-2 lg:px-8 px-2 py-8'>
				<Suspense fallback={<ModelCardSkeleton count={3} />}>
					<ModelChunk
						filters={{
							makes: preferences.preferences_brand,
							types: preferences.preferences_type,
						}}
						config={homeConfig}
					/>
				</Suspense>
			</div>
		</main>
	);
}
