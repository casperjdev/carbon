import 'server-only';
import { createClient } from '@/utils/supabase/server';
import { getUser, requireUser } from './auth';
import { MotorcycleRef } from '@/types/vehicles';
import { UserMotorcycle, UserPreferences } from '@/types/user';

export async function isFavorite(item: MotorcycleRef): Promise<boolean> {
	const user = await getUser();
	if (!user) return false;

	const sb = await createClient();
	const { data, error } = await sb
		.from('user_favorites')
		.select('id')
		.match({
			user_id: user.id,
			make_key: item.makeKey,
			model_key: item.modelKey,
			year: item.year,
		})
		.maybeSingle();

	if (error) {
		console.error('Error checking favorite:', error.message, error.code, error.details);
		return false;
	}

	return !!data;
}

export async function getFavorites(): Promise<UserMotorcycle[]> {
	const user = await requireUser();
	const sb = await createClient();

	const { data, error } = await sb
		.from('user_favorites')
		.select('make_key, model_key, year')
		.eq('user_id', user.id);

	if (error) {
		console.error('Error fetching favorites:', error.message, error.code, error.details);
		throw new Error('Failed to fetch favorites');
	}
	return data ?? [];
}

export async function getRecent(): Promise<UserMotorcycle[]> {
	const user = await requireUser();
	const sb = await createClient();

	const { data, error } = await sb
		.from('user_recently_viewed')
		.select('make_key, model_key, year')
		.eq('user_id', user.id);

	if (error) {
		console.error('Error fetching recently viewed:', error.message, error.code, error.details);
		throw new Error('Failed to fetch recently viewed');
	}
	return data;
}

export async function getPreferences(): Promise<UserPreferences> {
	const user = await requireUser();
	const sb = await createClient();

	const { data, error } = await sb
		.from('users')
		.select('preferences_brand, preferences_type')
		.eq('id', user.id)
		.single();
	if (error) {
		console.error('Error fetching user preferences:', error.message, error.code, error.details);
		throw new Error('Failed to fetch user preferences');
	}
	return data;
}
