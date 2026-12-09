'use server';

import { loginSchema, registerSchema, updateSchema } from '@/lib/validation';
import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function signInWithEmail(email: string, password: string) {
	const parsed = loginSchema.safeParse({ email, password });
	if (!parsed.success) return { error: 'Invalid email or password' };

	const sb = await createClient();
	const { error } = await sb.auth.signInWithPassword(parsed.data);

	if (error) return { error: 'Invalid email or password' };

	redirect('/home');
}

export async function signUpWithEmail(username: string, email: string, password: string) {
	const parsed = registerSchema.safeParse({ username, email, password });
	if (!parsed.success) return { error: 'Failed to register user' };

	const sb = await createClient();

	const { error } = await sb.auth.signUp({
		email,
		password,
		options: {
			data: {
				display_name: username,
			},
		},
	});

	if (error) return { error: 'Failed to register user' };

	redirect('/home');
}

export async function signOut() {
	const sb = await createClient();

	await sb.auth.signOut();

	redirect('/');
}

export async function updateUser(username: string, email: string) {
	const parsed = updateSchema.safeParse({ username, email });
	if (!parsed.success) return { error: 'Invalid username or email' };

	const sb = await createClient();
	const { error } = await sb.auth.updateUser({
		email: email,
		data: {
			display_name: username,
		},
	});

	if (error) return { error: 'Failed to update user data.' };

	revalidatePath('/account');
}
