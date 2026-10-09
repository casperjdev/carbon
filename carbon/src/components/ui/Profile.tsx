import Link from 'next/link';
import { Button } from './Button';
import { getUser } from '@/lib/auth';

export const Profile = async () => {
	const user = await getUser();

	return (
		<div className='flex flex-row gap-2'>
			<Link href={'/signin'}>
				<Button>Sign in</Button>
			</Link>
			<Link href={'/signup'}>
				<Button variant='clear'>Sign Up</Button>
			</Link>
			{user.data.user?.email}
		</div>
	);
};
