import { Button } from '@/components/ui/Button';
import { getUser, signOut } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Page() {
	const user = await getUser();
	if (!user.data.user) {
		redirect('/signup');
	}

	const onSubmit = async () => {
		'use server';
		await signOut();
		redirect('/');
	};

	return (
		<main>
			<p>Username: {user.data.user.user_metadata.display_name}</p>
			<p>E-mail: {user.data.user.email}</p>
			<p>User since: {new Date(user.data.user.created_at).toLocaleDateString()}</p>
			<form action={onSubmit}>
				<Button type='submit'>Sign Out</Button>
			</form>
		</main>
	);
}
