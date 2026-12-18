
/* =========================================
   CARZAWY - SUPABASE CONNECTION
========================================= */

const SUPABASE_URL = "https://iqfoxtxzgblugpduuuws.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_1qJA4h5IBtRYT9GvADdX7g_qgTjhWjw";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

/* =========================================
   TEST DATABASE CONNECTION
========================================= */

async function testSupabaseDatabase() {
    const { data, error } = await window.supabaseClient
        .from("makes")
        .select("id, name, name_ar, logo_url")
        .limit(5);

    if (error) {
        console.error("Carzawy Database Error:", error.message);
        return;
    }

    console.log("Carzawy Database Read Successfully:", data);
}

testSupabaseDatabase();