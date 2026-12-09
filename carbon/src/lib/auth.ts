import 'server-only';
import { cache } from 'react';
import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';

export const getUser = cache(async () => {
	const sb = await createClient();
	const { data, error } = await sb.auth.getUser();
	return error ? null : data.user;
});

export const requireUser = async () => {
	const user = await getUser();
	if (!user) redirect('/login');
	return user;
};

export const blockUser = async () => {
	const user = await getUser();
	if (user) redirect('/home');
	return user;
};
