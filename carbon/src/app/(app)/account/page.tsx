import { AccountDetails } from '@/components/account/AccountDetails';
import { AccountPreferences } from '@/components/account/AccountPreferences';
import { AccountSignOut } from '@/components/account/AccountSignOut';
import { requireUser } from '@/lib/auth';
import { getPreferences } from '@/lib/user';
import { getAllMotoMakes, getAllMotoTypes } from '@/lib/vehicles';

export default async function Page() {
	const user = await requireUser();
	const prefs = await getPreferences();

	const makes = (await getAllMotoMakes()).map((entry) => entry.make_key);
	const types = (await getAllMotoTypes()).map((entry) => entry.type);

	return (
		<main className='w-full min-h-[calc(100svh-4rem)] flex flex-col relative py-16 px-4 gap-8'>
			<div className='absolute inset-0 -z-10 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
			<h1 className='font-staatliches absolute top-0 left-0 xl:leading-52 md:leading-27 leading-13 xl:text-[16rem] md:text-[8rem] text-[4rem] opacity-15 w-full text-5xl'>
				Account
			</h1>
			<div className='max-w-7xl w-full mx-auto flex-1 relative flex lg:flex-row flex-col justify-between gap-8'>
				<AccountDetails user={user} />
				<AccountPreferences {...{ preferences: prefs, makes, types }} />
			</div>
			<AccountSignOut />
		</main>
	);
}
