import { Button } from '@/components/ui/Button';
import { getUser, signOut } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Page() {
	const user = await getUser();
	if (!user.data.user) {
		redirect('/register');
	}

	const onSubmit = async () => {
		'use server';
		await signOut();
		redirect('/');
	};

	return (
		<main className='w-full min-h-[calc(100svh-4rem)] flex flex-col relative'>
			<div className='absolute inset-0 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />
			<h1 className='font-staatliches md:text-7xl w-full text-5xl text-center py-4'>Account</h1>
			<div className='max-w-5xl w-full px-4 mx-auto flex-1 relative flex flex-col gap-8 justify-center'>
				<div>
					<h2 className='font-extralight md:text-5xl text-3xl -mb-3'>USERNAME</h2>
					<h2 className='font-staatliches md:text-7xl text-5xl'>
						{user.data.user.user_metadata.display_name}
					</h2>
				</div>
				<div>
					<h2 className='font-extralight md:text-5xl text-3xl -mb-3'>E-MAIL</h2>
					<h2 className='font-staatliches md:text-7xl text-5xl'>{user.data.user.email}</h2>
				</div>
				<div>
					<h2 className='font-extralight md:text-5xl text-3xl -mb-3'>WITH US SINCE:</h2>
					<h2 className='font-staatliches md:text-7xl text-5xl'>
						{new Date(user.data.user.created_at).toLocaleDateString()}
					</h2>
				</div>
				<form action={onSubmit}>
					<Button type='submit' tone='danger' variant='clear'>
						Sign Out
					</Button>
				</form>
			</div>
		</main>
	);
}
