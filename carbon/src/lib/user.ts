'use server';
import { createClient } from '@supabase/supabase-js'

export type BDMotoData = {
    user_id: string;
    make_key: string;
    model_key: string;
    year: number;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!; 
const supabase = createClient(supabaseUrl, supabaseKey);

//---------------------------
// Favorites Functions
//---------------------------

// Add a moto to the favorites list for a user
export async function addMotoToFavorites(motoData: BDMotoData){
    const { data, error } = await supabase
        .from('user_favorites')
        .insert([
            {
                user_id: motoData.user_id,
                make_key: motoData.make_key,
                model_key: motoData.model_key,
                year: motoData.year
            }
        ])
        .select();

    if (error) {
        console.error('Error adding moto to favourites:', error.message, error.code, error.details);
        throw new Error('Failed to add moto to favourites');
    }
    return data;
}

// Get the favorite motos for a specific user
export async function getFavoritesByUserId(userId: string) {
    const { data, error } = await supabase
        .from('user_favorites')
        .select('user_id, make_key, model_key, year')
        .eq('user_id', userId);

    if (error) {
        console.error('Error fetching favorites:', error.message, error.code, error.details);
        throw new Error('Failed to fetch favorites');
    }
    return data;
}

// Remove a specific moto from the favorites list for a user
export async function removeMotoFromFavorites(motoData: BDMotoData) {
    const { data, error } = await supabase
        .from('user_favorites')
        .delete()
        .match({
            user_id: motoData.user_id,
            make_key: motoData.make_key,
            model_key: motoData.model_key,
            year: motoData.year
        })
        .select();

    if (error) {
        console.error('Error removing moto from favorites:', error.message, error.code, error.details);
        throw new Error('Failed to remove moto from favorites');
    }
    return data;
}

//---------------------------
// Recently Viewed Functions
//---------------------------

// Add a moto to the recently viewed list for a user
export async function addMotoToRecentlyViewed(motoData: BDMotoData){
    const { data, error } = await supabase
        .from('user_recently_viewed')
        .insert([
            {
                user_id: motoData.user_id,
                make_key: motoData.make_key,
                model_key: motoData.model_key,
                year: motoData.year
            }
        ])
        .select();

    if (error) {
        console.error('Error adding moto to recently viewed:', error);
        throw new Error('Failed to add moto to recently viewed');
    }
    return data;
}

// Get the recently viewed motos for a specific user
export async function getRecentlyViewedByUserId(userId: string) {
    const { data, error } = await supabase
        .from('user_recently_viewed')
        .select('*')
        .eq('user_id', userId);

    if (error) {
        console.error('Error fetching recently viewed:', error.message, error.code, error.details);
        throw new Error('Failed to fetch recently viewed');
    }
    return data;
}

// Remove a specific moto from the recently viewed list for a user
export async function removeMotoFromRecentlyViewed(motoData: BDMotoData) {
    const { data, error } = await supabase
        .from('user_recently_viewed')
        .delete()
        .match({
            user_id: motoData.user_id,
            make_key: motoData.make_key,
            model_key: motoData.model_key,
            year: motoData.year
        })
        .select();

    if (error) {
        console.error('Error removing moto from recently viewed:', error.message, error.code, error.details);
        throw new Error('Failed to remove moto from recently viewed');
    }
    return data;
}

//---------------------------
// User Preferences Functions
//---------------------------

// Set user preferences for a specific user
export async function setUserPreferences(userID: string, make_key?: string[], type_key?: string[], year?: number[])
{
    const updatePayload: Record<string, any> = {};
    if (make_key !== undefined && make_key !== null) updatePayload.preferences_brand = make_key;
    if (type_key !== undefined && type_key !== null) updatePayload.preferences_type = type_key;
    if (year !== undefined && year !== null) updatePayload.preferences_year = year;
    
    if(Object.keys(updatePayload).length === 0) {
        return { success: true, message: "No preferences to update." };
    }

    const { data, error } = await supabase
        .from('users')
        .update(updatePayload)
        .eq('id', userID)
        .select();

    if (error) {
        console.error('Error setting preferences:', error);
        throw new Error('Failed to set preferences');
    }
    return data;
}

// Get user preferences for a specific user
export async function getUserPreferences(userID: string) {
    const { data, error } = await supabase
        .from('users')
        .select('preferences_brand, preferences_type, preferences_year')
        .eq('id', userID)
        .single();
    if (error) {
        console.error('Error fetching user preferences:', error.message, error.code, error.details);
        throw new Error('Failed to fetch user preferences');
    }
    return data;
}

// Remove user preferences for a specific user
export async function removeUserPreferences(userID: string) {
    const { data, error } = await supabase
        .from('users')
        .update({
            preferences_brand: null,
            preferences_type: null,
            preferences_year: null
        })
        .eq('id', userID)
        .select();

        if (error) {
            console.error('Error removing user preferences:', error.message, error.code, error.details);
            throw new Error('Failed to remove user preferences');
        }
    return data;
}