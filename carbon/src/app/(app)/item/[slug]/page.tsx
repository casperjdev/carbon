import { ItemDisplay } from '@/components/item/ItemDisplay';
import { ItemReccomended } from '@/components/item/ItemReccomended';
import { ItemSpecs } from '@/components/item/ItemSpecs';
import { getSingleMotorcycle } from '@/lib/vehicles';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;

	const model = await getSingleMotorcycle(
		slug.split('_')[0],
		slug.split('_')[1],
		Number(slug.split('_')[2]),
	);
	const fullSpecs = model?.specs;

	return (
		<main className='flex flex-col'>
			<ItemDisplay item={model!} />
			<ItemSpecs specs={fullSpecs!} />
			<ItemReccomended item={model!} />
		</main>
	);
}
