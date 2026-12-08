'use server';

import { loginSchema, registerSchema } from '@/lib/validation';
import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';

export async function signInWithEmail(email: string, password: string) {
	const parsed = loginSchema.safeParse({ email, password });
	if (!parsed.success) return { error: 'Invalid email or password' };

	const sb = await createClient();
	const { error } = await sb.auth.signInWithPassword(parsed.data);

	if (error) return { error: 'Invalid email or password' };

	redirect('/home');
}

export async function signUpWithEmail(name: string, email: string, password: string) {
	const parsed = registerSchema.safeParse({ name, email, password });
	if (!parsed.success) return { error: 'Failed to register user' };

	const sb = await createClient();

	const { error } = await sb.auth.signUp({
		email,
		password,
		options: {
			data: {
				display_name: name,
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
