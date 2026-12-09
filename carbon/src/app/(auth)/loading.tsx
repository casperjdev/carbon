import { Spinner } from '@/components/ui/Spinner';
import { ViewTransition } from 'react';

export default function Loading() {
	return (
		<ViewTransition exit={'loader-fade-out'} default={'none'}>
			<div className='w-svw h-svh bg-neutral-200 flex justify-center items-center'>
				<Spinner size={128} />
			</div>
		</ViewTransition>
	);
}
