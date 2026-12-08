'use client';

import { signOut } from '@/actions/auth';
import { Button } from '../ui/Button';
import { useTransition } from 'react';

export const AccountSignOut = () => {
	const [isSigningOut, startSignOut] = useTransition();

	return (
		<Button
			type='button'
			tone='danger'
			disabled={isSigningOut}
			className='mx-auto w-32!'
			onClick={() => startSignOut(() => signOut())}>
			Sign Out
		</Button>
	);
};
