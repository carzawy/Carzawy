
/* =========================================
   CARZAWY - HOME PAGE BRANDS
========================================= */

async function loadHomeBrands() {
    const brandsGrid = document.getElementById("home-brands-grid");

    if (!brandsGrid || !window.supabaseClient) {
        console.error("Carzawy: Brands container or Supabase client not found.");
        return;
    }

    brandsGrid.innerHTML = `
        <p class="brands-loading">Loading brands...</p>
    `;

    const { data: brands, error } = await window.supabaseClient
        .from("makes")
        .select("id, slug, name, name_ar, logo_url, logo_scale, sort_name")
        .eq("is_active", true)
        .order("sort_name", { ascending: true });

    if (error) {
        console.error("Carzawy: Failed to load brands:", error.message);
        brandsGrid.innerHTML = `
            <p class="brands-error">Unable to load car brands.</p>
        `;
        return;
    }

    if (!brands || brands.length === 0) {
        brandsGrid.innerHTML = `
            <p class="brands-empty">No brands available at the moment.</p>
        `;
        return;
    }

    const isArabic =
        document.documentElement.lang.toLowerCase().startsWith("ar") ||
        document.documentElement.dir === "rtl";

    brandsGrid.innerHTML = brands.map(brand => {
        const brandName = isArabic
            ? (brand.name_ar || brand.name)
            : brand.name;

        const scale = Math.min(
            Math.max(Number(brand.logo_scale) || 1, 0.5),
            2
        );

        return `
            <div class="brand-card" data-brand-id="${brand.id}">
                <img
                    class="brand-logo-image"
                    src="${brand.logo_url || ""}"
                    alt="${brandName}"
                    loading="lazy"
                    style="transform: scale(${scale})"
                >
                <span>${brandName}</span>
            </div>
        `;
    }).join("");

    console.log(`Carzawy: Successfully loaded ${brands.length} brands.`);
}

/* Initial load */
loadHomeBrands();

/* Reload when language changes */
window.addEventListener("languageChanged", loadHomeBrands);