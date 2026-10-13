import Link from 'next/link';
import { Button } from './Button';
import { getUser } from '@/lib/auth';
import { User } from 'lucide-react';

export const Profile = async () => {
	const user = await getUser();

	return (
		<>
			{user.data.user ? (
				<Link className='flex flex-row gap-2 justify-center items-center' href={'/account'}>
					<User size={32} />
					<div className='flex flex-col justify-center -space-y-1'>
						<span className='text-sm font-bold'>{user.data.user?.user_metadata.display_name}</span>
						<span className='text-xs'>{user.data.user.email}</span>
					</div>
				</Link>
			) : (
				<div className='flex flex-row gap-2 justify-center items-center'>
					<Link href={'/signin'}>
						<Button>Sign in</Button>
					</Link>
					<Link href={'/signup'}>
						<Button variant='clear'>Sign Up</Button>
					</Link>
				</div>
			)}
		</>
	);
};
