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
	return data;
}

export async function addRecent(item: MotorcycleRef) {
	const user = await getUser();
	if (!user) return;

	const sb = await createClient();

	const { data, error } = await sb
		.from('user_recently_viewed')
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

	const updatePayload: Record<string, any> = {};
	if (brands !== undefined && brands !== null) updatePayload.preferences_brand = brands;
	if (types !== undefined && types !== null) updatePayload.preferences_type = types;

	if (Object.keys(updatePayload).length === 0) {
		return { success: true, message: 'No preferences to update.' };
	}

	const { data, error } = await sb.from('users').update(updatePayload).eq('id', user.id).select();

	if (error) {
		console.error('Error setting preferences:', error);
		throw new Error('Failed to set preferences');
	}
	revalidatePath('/account');

	return data;
}
