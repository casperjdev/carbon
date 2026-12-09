import { HeroFeatured } from '@/components/hero/HeroFeatured';

export default async function Home() {
	return (
		<main className='w-full min-h-[calc(100svh-4rem)] flex flex-col'>
			<HeroFeatured />
		</main>
	);
}
