import { AccountDetails } from '@/components/account/AccountDetails';
import { requireUser } from '@/lib/auth';

export default async function Page() {
	const user = await requireUser();

	return (
		<main className='w-full min-h-[calc(100svh-4rem)] flex flex-col relative'>
			<div className='absolute inset-0 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
			<h1 className='font-staatliches absolute top-0 left-0 xl:leading-52 md:leading-27 leading-13 xl:text-[16rem] md:text-[8rem] text-[4rem] opacity-15 w-full text-5xl'>
				Account
			</h1>
			<div className='max-w-7xl w-full px-4 mx-auto flex-1 relative flex flex-row items-center justify-between gap-8 py-16'>
				<AccountDetails user={user} />
			</div>
		</main>
	);
}
