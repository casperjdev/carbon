'use client';

import { User } from '@supabase/supabase-js';
import { Button } from '../ui/Button';
import { signOut, updateUser } from '@/actions/auth';
import * as z from 'zod';
import { useState, useTransition } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateSchema } from '@/lib/validation';
import { TextBox } from '../ui/TextBox';

type UpdateForm = z.infer<typeof updateSchema>;

export const AccountDetails = ({ user }: { user: User }) => {
	const [editing, setEditing] = useState(false);

	const {
		register,
		handleSubmit,
		formState: { errors, touchedFields },
	} = useForm({
		mode: 'all',
		defaultValues: {
			username: user.user_metadata.display_name!,
			email: user.email!,
		},
		resolver: zodResolver(updateSchema),
	});

	const onSubmit: SubmitHandler<UpdateForm> = async (data) => {
		if (data.email === user.email && data.username === user.user_metadata.display_name) {
			setEditing(false);
			return;
		}
		const error = await updateUser(data.username, data.email);
		if (!error) {
			setEditing(false);
		}
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)} className='flex-1 flex flex-col gap-8'>
			<div>
				<h2 className='font-extralight md:text-5xl text-3xl'>USERNAME</h2>
				{editing ? (
					<TextBox
						className='md:text-7xl text-5xl font-staatliches md:h-20 h-14'
						placeholder='Enter Username...'
						state={`${!touchedFields.username ? 'normal' : errors.username ? 'error' : 'success'}`}
						{...register('username')}
					/>
				) : (
					<h2 className='font-staatliches md:text-7xl text-5xl px-3 py-1'>
						{user.user_metadata.display_name}
					</h2>
				)}
			</div>
			<div>
				<h2 className='font-extralight md:text-5xl text-3xl'>E-MAIL</h2>
				{editing ? (
					<TextBox
						className='md:text-7xl text-5xl font-staatliches md:h-20 h-14'
						placeholder='Enter E-Mail...'
						state={`${!touchedFields.email ? 'normal' : errors.email ? 'error' : 'success'}`}
						{...register('email')}
					/>
				) : (
					<h2 className='font-staatliches md:text-7xl text-5xl px-3 py-1'>{user.email}</h2>
				)}
			</div>
			<div>
				<h2 className='font-extralight md:text-5xl text-3xl'>WITH US SINCE:</h2>
				<h2 className='font-staatliches md:text-7xl text-5xl px-3 py-1'>
					{new Date(user.created_at).toLocaleDateString()}
				</h2>
			</div>
			<div className='flex flex-row gap-2'>
				{editing ? (
					<Button key='save' type='submit'>
						Save Changes
					</Button>
				) : (
					<Button key='edit' type='button' onClick={() => setEditing(true)}>
						Edit profile
					</Button>
				)}
			</div>
		</form>
	);
};
