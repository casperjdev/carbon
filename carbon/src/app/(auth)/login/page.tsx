'use client';

import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/lib/validation';
import * as z from 'zod';
import { TextBox } from '@/components/ui/TextBox';
import { Button } from '@/components/ui/Button';
import { signInWithEmail, signUpWithEmail } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';

type LoginForm = z.infer<typeof loginSchema>;

export default function Page() {
	const {
		register,
		handleSubmit,
		watch,
		formState: { errors, touchedFields },
	} = useForm({
		mode: 'all',
		resolver: zodResolver(loginSchema),
	});
	const onSubmit: SubmitHandler<LoginForm> = (data) => {
		const res = signInWithEmail(data.email, data.password);
		redirect('/home');
	};

	const password = watch('password');

	return (
		<form onSubmit={handleSubmit(onSubmit)} className='w-full flex flex-col items-center gap-8'>
			<h1 className='font-staatliches text-center text-5xl'>Welcome back!</h1>

			<div className='w-full flex flex-col gap-2 relative'>
				<label htmlFor='email' className='font-extralight text-3xl'>
					E-MAIL ADDRESS
				</label>
				<TextBox
					placeholder='Enter E-Mail...'
					state={`${!touchedFields.email ? 'normal' : errors.email ? 'error' : 'success'}`}
					{...register('email')}
				/>
			</div>

			<div className='w-full flex flex-col gap-2 relative'>
				<label htmlFor='password' className='font-extralight text-3xl'>
					PASSWORD
				</label>

				<TextBox
					placeholder='Password...'
					type='password'
					state={`${!touchedFields.password ? 'normal' : errors.password ? 'error' : 'success'}`}
					{...register('password')}
				/>
			</div>

			<Button type='submit' className='w-max mx-auto'>
				Sign In
			</Button>

			<Link href={'/register'}>
				New to <span className='font-staatliches'>CARBON</span>?{' '}
				<span className='font-bold'>Sign Up</span>
			</Link>
		</form>
	);
}
