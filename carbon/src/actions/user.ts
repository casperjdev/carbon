'use server';

import { MotorcycleRef } from '@/types/vehicles';
import { createClient } from '@/utils/supabase/server';
import { getUser, requireUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function addFavorite(item: MotorcycleRef) {
	const user = await requireUser();
	const sb = await createClient();

	const { data, error } = await sb
		.from('user_favorites')
		.insert([
			{
				user_id: user.id,
				make_key: item.makeKey,
				model_key: item.modelKey,
				year: item.year,
			},
		])
		.select();

	if (error) {
		console.error('Error adding moto to favourites:', error.message, error.code, error.details);
		throw new Error('Failed to add moto to favourites');
	}
	revalidatePath(`/item/${item.makeKey}_${item.modelKey}_${item.year}`);
	return data;
}

export async function removeFavourite(item: MotorcycleRef) {
	const user = await requireUser();
	const sb = await createClient();

	const { data, error } = await sb
		.from('user_favorites')
		.delete()
		.match({
			user_id: user.id,
			make_key: item.makeKey,
			model_key: item.modelKey,
			year: item.year,
		})
		.select();

	if (error) {
		console.error('Error removing moto from favorites:', error.message, error.code, error.details);
		throw new Error('Failed to remove moto from favorites');
	}
	revalidatePath(`/item/${item.makeKey}_${item.modelKey}_${item.year}`);
	return data;
}

export async function addRecent(item: MotorcycleRef) {
	const user = await getUser();
	if (!user) return;

	const sb = await createClient();

	const { data, error } = await sb
		.from('user_recently_viewed')
		.upsert(
			{
				user_id: user.id,
				make_key: item.makeKey,
				model_key: item.modelKey,
				year: item.year,
				viewed_at: new Date().toISOString(),
			},
			{ onConflict: 'user_id,make_key,model_key,year' },
		)
		.select();

	if (error) {
		console.error('Error adding moto to recently viewed:', error);
		throw new Error('Failed to add moto to recently viewed');
	}
	return data;
}

export async function removeRecent(item: MotorcycleRef) {
	const user = await getUser();
	if (!user) return;

	const sb = await createClient();

	const { data, error } = await sb
		.from('user_recently_viewed')
		.delete()
		.match({
			user_id: user.id,
			make_key: item.makeKey,
			model_key: item.modelKey,
			year: item.year,
		})
		.select();

	if (error) {
		console.error(
			'Error removing moto from recently viewed:',
			error.message,
			error.code,
			error.details,
		);
		throw new Error('Failed to remove moto from recently viewed');
	}
	return data;
}

export async function updatePreferences(brands?: string[], types?: string[]) {
	const user = await requireUser();
	const sb = await createClient();

	const { data, error } = await sb
		.from('users')
		.update({
			preferences_brand: brands,
			preferences_type: types,
		})
		.eq('id', user.id)
		.select();

	if (error) {
		console.error('Error setting preferences:', error);
		throw new Error(error.message);
	}
	revalidatePath('/account');

	return data;
}
