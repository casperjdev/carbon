import Link from 'next/link';
import { Button } from '../Button';
import { User as UserIcon } from 'lucide-react';
import { User } from '@supabase/supabase-js';

type ProfileProps = {
	user: User | null;
};

export const Profile = async ({ user }: ProfileProps) => {
	return (
		<>
			{user ? (
				<Link className='flex flex-row gap-2 justify-center items-center' href={'/account'}>
					<UserIcon size={32} />
					<div className='flex flex-col justify-center -space-y-1'>
						<span className='text-sm font-bold'>{user?.user_metadata.display_name}</span>
						<span className='text-xs'>{user.email}</span>
					</div>
				</Link>
			) : (
				<div className='flex flex-row gap-2 justify-center items-center'>
					<Link href={'/login'}>
						<Button>Sign in</Button>
					</Link>
					<Link href={'/register'}>
						<Button variant='clear'>Sign Up</Button>
					</Link>
				</div>
			)}
		</>
	);
};
