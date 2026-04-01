// Supabase configuration
const supabaseUrl = "https://jshyefrvqtrwbyoflwbz.supabase.co";
const supabaseKey = "sb_publishable_UQ-z-wmCTX-zoH5Ax7a1cA_CZySFeP9";

// ✅ SAFE: avoid redeclaration
if (!window.appSupabase) {
    window.appSupabase = window.supabase.createClient(supabaseUrl, supabaseKey);
}   