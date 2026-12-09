import { Logo } from '@/components/ui/Logo';
import Image from 'next/image';
import { ReactNode } from 'react';
export default function AuthLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<main className='px-4 bg-neutral-200 text-zinc-800 relative h-svh w-full lg:max-w-2xl mr-auto flex flex-col justify-center items-center'>
				<Logo
					color='currentColor'
					className='w-full h-full absolute inset-0 opacity-50 text-zinc-50'
				/>
				<div className='absolute left-4 bottom-4 flex flex-row justify-center items-center gap-2'>
					<Logo size={32} />
					<span className='font-staatliches text-3xl'>carbon</span>
				</div>
				<div className='z-10 w-full max-w-lg'>{children}</div>
			</main>
			<div className='absolute inset-0 w-full h-full -z-100 flex items-center justify-center text-6xl text-zinc-800'>
				<Image
					src={'/pictures/banners/5.jpg'}
					alt={'moto'}
					className='absolute inset-0 w-full h-full object-right object-cover opacity-50 pointer-events-none'
					width={2048}
					height={2048}
				/>
			</div>
		</>
	);
}
