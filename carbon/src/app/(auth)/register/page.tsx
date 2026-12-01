'use client';

import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '@/lib/validation';
import * as z from 'zod';
import { TextBox } from '@/components/ui/TextBox';
import { Button } from '@/components/ui/Button';
import { signUpWithEmail } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';

type RegisterForm = z.infer<typeof registerSchema>;

export default function Page() {
	const {
		register,
		handleSubmit,
		watch,
		formState: { errors, touchedFields },
	} = useForm({
		mode: 'all',
		resolver: zodResolver(registerSchema),
	});
	const onSubmit: SubmitHandler<RegisterForm> = (data) => {
		signUpWithEmail(data.username, data.email, data.password);
		redirect('/home');
	};

	const password = watch('password');

	return (
		<form onSubmit={handleSubmit(onSubmit)} className='w-full flex flex-col items-center gap-8'>
			<h1 className='font-staatliches text-center text-5xl'>Create an account</h1>

			<div className='w-full flex flex-col gap-2 relative'>
				<label htmlFor='username' className='font-extralight text-3xl'>
					USERNAME
				</label>
				<TextBox
					placeholder='Enter username...'
					state={`${!touchedFields.username ? 'normal' : errors.username ? 'error' : 'success'}`}
					{...register('username')}
				/>
				<p
					className={`absolute -bottom-6 ${errors.username ? 'text-red-800' : 'text-emerald-800'}`}>
					{touchedFields.username && (errors.username?.message || 'Looks good!')}
				</p>
			</div>

			<div className='w-full flex flex-col gap-2 relative'>
				<label htmlFor='email' className='font-extralight text-3xl'>
					E-MAIL ADDRESS
				</label>
				<TextBox
					placeholder='Enter E-Mail...'
					state={`${!touchedFields.email ? 'normal' : errors.email ? 'error' : 'success'}`}
					{...register('email')}
				/>
				<p className={`absolute -bottom-6 ${errors.email ? 'text-red-800' : 'text-emerald-800'}`}>
					{touchedFields.email && (errors.email?.message || 'Looks good!')}
				</p>
			</div>

			<div className='w-full flex flex-col gap-2 relative'>
				<label htmlFor='password' className='font-extralight text-3xl'>
					CHOOSE A PASSWORD
				</label>
				<p>Your password must contain:</p>
				<ul className='font-bold'>
					<li className={`${password?.length >= 8 && 'line-through opacity-50 text-emerald-800'}`}>
						At least 8 characters
					</li>
					<li className={`${/[A-Z]/.test(password) && 'line-through opacity-50 text-emerald-800'}`}>
						1 capital letter
					</li>
					<li className={`${/[0-9]/.test(password) && 'line-through opacity-50 text-emerald-800'}`}>
						1 number
					</li>
					<li
						className={`${/[^A-Za-z0-9]/.test(password) && 'line-through opacity-50 text-emerald-800'}`}>
						1 special character
					</li>
				</ul>
				<TextBox
					placeholder='Password...'
					type='password'
					state={`${!touchedFields.password ? 'normal' : errors.password ? 'error' : 'success'}`}
					{...register('password')}
				/>
				<p
					className={`absolute -bottom-6 ${errors.password ? 'text-red-800' : 'text-emerald-800'}`}>
					{touchedFields.password && (errors.password?.message || 'Looks good!')}
				</p>
			</div>

			<Button type='submit' className='w-max mx-auto'>
				Sign Up
			</Button>

			<Link href={'/login'}>
				Already on <span className='font-staatliches'>CARBON</span>?{' '}
				<span className='font-bold'>Sign In</span>
			</Link>
		</form>
	);
}
