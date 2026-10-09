'use server';

import { createClient } from '@/utils/supabase/server';

export async function signInWithEmail(email: string, password: string) {
	const sb = await createClient();

	return await sb.auth.signInWithPassword({
		email,
		password,
	});
}

export async function signUpWithEmail(name: string, email: string, password: string) {
	const sb = await createClient();

	return await sb.auth.signUp({
		email,
		password,
		options: {
			data: {
				display_name: name,
			},
		},
	});
}

export async function signOut() {
	const sb = await createClient();

	return await sb.auth.signOut();
}

export async function getUser() {
	const sb = await createClient();

	return await sb.auth.getUser();
}
