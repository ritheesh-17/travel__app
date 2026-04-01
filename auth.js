/**
 * Authentication Module
 * Requires supabaseClient.js to be loaded first
 */

/**
 * Get current authenticated user
 * @returns {Promise<Object|null>} user object or null
 */
async function getCurrentUser() {
    try {
        const { data, error } = await window.appSupabase.auth.getUser();
        if (error || !data.user) {
            return null;
        }
        return data.user;
    } catch (e) {
        return null;
    }
}

/**
 * Login with email and password
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<{error: string|null}>}
 */
async function login(email, password) {
    const { data, error } = await window.appSupabase.auth.signInWithPassword({
        email,
        password,
    });
    
    if (error) {
        return { error: error.message };
    }
    return { error: null };
}

/**
 * Signup with email and password
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<{error: string|null}>}
 */
async function signup(email, password, name, dob) {
    const { data, error } = await window.appSupabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name,
                dob: dob
            }
        }
    });
    
    if (error) {
        return { error: error.message };
    }
    return { error: null };
}

/**
 * Update user profile data
 * @param {string} name 
 * @returns {Promise<{error: string|null}>}
 */
async function updateProfile(name) {
    const { data, error } = await window.appSupabase.auth.updateUser({
        data: { full_name: name }
    });
    
    if (error) {
        return { error: error.message };
    }
    return { error: null };
}

/**
 * Logout the current user
 */
async function logout() {
    await window.appSupabase.auth.signOut();
    window.location.href = 'login.html';
}

/**
 * Redirects to login.html if not authenticated
 * Returns the user object if authenticated
 */
async function requireAuth() {
    const user = await getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

/**
 * Redirects to index.html if already authenticated
 */
async function requireGuest() {
    const user = await getCurrentUser();
    if (user) {
        window.location.href = 'index.html';
    }
}

// Expose functions globally
window.auth = {
    getCurrentUser,
    login,
    signup,
    logout,
    requireAuth,
    requireGuest,
    updateProfile
};
