/**
 * Favorites API Module
 * Consumes appSupabase from supabaseClient.js
 */

/**
 * Fetch all favorites for the current user
 * @param {Object} user - The current authenticated user
 * @returns {Promise<Array>} List of favorite places
 */
async function getFavorites(user) {
    if (!user || !user.id) return [];

    try {
        const { data, error } = await window.appSupabase
            .from('favorites')
            .select('*')
            .eq('user_id', user.id);

        if (error) {
            console.error('Error fetching favorites:', error);
            return [];
        }
        return data;
    } catch (e) {
        console.error('Exception fetching favorites:', e);
        return [];
    }
}

/**
 * Toggle a favorite place (insert if not exists, delete if exists)
 * @param {Object} user - Authenticated user
 * @param {Object} placeData - Place data {place_id, name, location, image, rating}
 * @returns {Promise<{isFavorite: boolean, error: string|null}>}
 */
async function toggleFavorite(user, placeData) {
    if (!user || !user.id) return { error: 'Not authenticated' };

    try {
        // 1. Check if already favorited
        const { data: existing, error: fetchError } = await window.appSupabase
            .from('favorites')
            .select('id')
            .eq('user_id', user.id)
            .eq('place_id', String(placeData.place_id));

        if (fetchError) {
            return { error: fetchError.message };
        }

        // 2. If exists -> delete
        if (existing && existing.length > 0) {
            const { error: deleteError } = await window.appSupabase
                .from('favorites')
                .delete()
                .eq('id', existing[0].id);

            if (deleteError) {
                return { error: deleteError.message };
            }
            return { isFavorite: false, error: null };
        } 
        
        // 3. If doesn't exist -> insert
        const { error: insertError } = await window.appSupabase
            .from('favorites')
            .insert([{
                user_id: user.id,
                place_id: String(placeData.place_id),
                name: placeData.name,
                location: placeData.location,
                image: placeData.image,
                rating: placeData.rating
            }]);

        if (insertError) {
            return { error: insertError.message };
        }
        return { isFavorite: true, error: null };

    } catch (e) {
        return { error: e.message };
    }
}

// Expose globally
window.favoritesAPI = {
    getFavorites,
    toggleFavorite
};
