import { ModelChunk } from '@/components/ui/ModelChunk';
import { Suspense } from 'react';

export default function Page() {
	return (
		<Suspense fallback={'Loading...'}>
			<ModelChunk make='Kawasaki' year={2017} />
		</Suspense>
	);
}
