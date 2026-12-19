
/* =========================================
   CARZAWY - HOME PAGE BRANDS & NEW CARS
   Database-driven brands, search and new cars
========================================= */

let homeBrandsCache = null;
let homeBrandsLoading = null;
let homeBrandsExpanded = false;

let homeNewCarsCache = null;
let homeNewCarsLoading = null;


/* =========================================
   LOAD BRANDS FROM DATABASE
========================================= */

async function getHomeBrands() {
    if (homeBrandsCache) {
        return homeBrandsCache;
    }

    if (homeBrandsLoading) {
        return homeBrandsLoading;
    }

    homeBrandsLoading = (async () => {
        const { data, error } = await window.supabaseClient
            .from("makes")
            .select("id, slug, name, name_ar, logo_url, logo_scale, sort_name, home_sort_order")
            .eq("is_active", true)
            .order("name", { ascending: true });

        if (error) {
            console.error("Carzawy: Failed to load brands:", error.message);
            return null;
        }

        homeBrandsCache = data || [];
        return homeBrandsCache;
    })();

    const result = await homeBrandsLoading;
    homeBrandsLoading = null;

    return result;
}


/* =========================================
   GET CURRENT LANGUAGE
========================================= */

function isHomeArabic() {
    return (
        document.documentElement.lang.toLowerCase().startsWith("ar") ||
        document.documentElement.dir === "rtl"
    );
}


/* =========================================
   LOAD BRANDS INTO SEARCH SELECT
========================================= */

function renderHomeBrandSearch(brands) {
    const brandSelect = document.getElementById("search-brand");

    if (!brandSelect) return;

    const isArabic = isHomeArabic();
    const selectedValue = brandSelect.value;

    brandSelect.innerHTML = "";

    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = isArabic
        ? "كل الماركات"
        : "All Brands";

    brandSelect.appendChild(defaultOption);

    brands.forEach(brand => {
        const option = document.createElement("option");

        option.value = brand.id;
        option.textContent = isArabic
            ? (brand.name_ar || brand.name)
            : brand.name;

        brandSelect.appendChild(option);
    });

    if (brands.some(brand => brand.id === selectedValue)) {
        brandSelect.value = selectedValue;
    }
}


/* =========================================
   RENDER HOME BRANDS GRID
========================================= */

function renderHomeBrandsGrid(brands) {
    const brandsGrid = document.getElementById("home-brands-grid");

    if (!brandsGrid) return;

    const isArabic = isHomeArabic();
    const isMobile = window.matchMedia("(max-width: 700px)").matches;

    if (!brands.length) {
        brandsGrid.textContent = isArabic
            ? "لا توجد ماركات متاحة حاليًا."
            : "No brands available at the moment.";

        brandsGrid.className = "brands-grid brands-empty";
        return;
    }

    // Featured brands: ordered manually from the database
    const featuredBrands = brands
        .filter(brand =>
            brand.home_sort_order !== null &&
            brand.home_sort_order !== undefined
        )
        .sort((a, b) =>
            Number(a.home_sort_order) - Number(b.home_sort_order)
        )
        .slice(0, 8);

    // All brands: alphabetical order by English name
    const alphabeticalBrands = [...brands].sort((a, b) =>
        (a.name || "").localeCompare(
            b.name || "",
            "en",
            { sensitivity: "base" }
        )
    );

    // Mobile: 6 featured brands
    // Desktop: 8 featured brands
    const featuredLimit = isMobile ? 6 : 8;

    // Choose which list to display
    const displayBrands = homeBrandsExpanded
        ? alphabeticalBrands
        : featuredBrands.slice(0, featuredLimit);

    brandsGrid.className = homeBrandsExpanded
        ? "brands-grid show-all"
        : "brands-grid";

    brandsGrid.innerHTML = "";

    displayBrands.forEach(brand => {
        const brandName = isArabic
            ? (brand.name_ar || brand.name)
            : brand.name;

        const scale = Math.min(
            Math.max(Number(brand.logo_scale) || 1, 0.5),
            2
        );

        const card = document.createElement("a");
        card.href = `/pages/cars/brand.html?slug=${encodeURIComponent(brand.slug)}`;
        card.className = "brand-card";
        card.dataset.brandId = brand.id;
        card.setAttribute("aria-label", brandName);

        const image = document.createElement("img");
        image.className = "brand-logo-image";
        image.alt = brandName;
        image.loading = "lazy";
        image.style.transform = `scale(${scale})`;

        if (brand.logo_url) {
            image.src = brand.logo_url;
        }

        const name = document.createElement("span");
        name.textContent = brandName;

        card.appendChild(image);
        card.appendChild(name);

        brandsGrid.appendChild(card);
    });

    // See All / See Less Button
    if (brands.length > featuredLimit) {
        const seeAllButton = document.createElement("button");

        seeAllButton.className = "brands-see-all";
        seeAllButton.type = "button";

        seeAllButton.textContent = homeBrandsExpanded
            ? (isArabic ? "عرض أقل" : "See Less")
            : (isArabic ? "عرض الكل" : "See All");

        seeAllButton.setAttribute(
            "aria-expanded",
            String(homeBrandsExpanded)
        );

        seeAllButton.addEventListener("click", () => {
            homeBrandsExpanded = !homeBrandsExpanded;
            renderHomeBrandsGrid(brands);
        });

        brandsGrid.appendChild(seeAllButton);
    }
}


/* =========================================
   LOAD HOME BRANDS
========================================= */

async function loadHomeBrands() {
    const brandsGrid = document.getElementById("home-brands-grid");

    if (!brandsGrid || !window.supabaseClient) {
        console.error("Carzawy: Brands container or Supabase client not found.");
        return;
    }

    const brands = await getHomeBrands();

    if (!brands) {
        const isArabic = isHomeArabic();

        brandsGrid.textContent = isArabic
            ? "تعذر تحميل ماركات السيارات."
            : "Unable to load car brands.";

        return;
    }

    renderHomeBrandsGrid(brands);
    renderHomeBrandSearch(brands);

    console.log(`Carzawy: Successfully loaded ${brands.length} brands.`);
}


/* =========================================
   LOAD NEW CARS FROM DATABASE
========================================= */

async function getHomeNewCars() {
    if (homeNewCarsCache) {
        return homeNewCarsCache;
    }

    if (homeNewCarsLoading) {
        return homeNewCarsLoading;
    }

    homeNewCarsLoading = (async () => {

        const { data, error } = await window.supabaseClient
            .from("catalogue_trims")
            .select(`
                make_id,
                make_name,
                make_name_ar,
                model_id,
                model_name,
                model_name_ar,
                year_id,
                year,
                trim_id,
                trim_name,
                trim_name_ar,
                official_price,
                currency,
                market_price
            `)
            .order("year", { ascending: false })
            .limit(6);

        if (error) {
            console.error("Carzawy: Failed to load new cars:", error.message);
            return null;
        }

        const cars = data || [];

        if (!cars.length) {
            homeNewCarsCache = [];
            return homeNewCarsCache;
        }

        const yearIds = [...new Set(
            cars.map(car => car.year_id).filter(Boolean)
        )];

        const modelIds = [...new Set(
            cars.map(car => car.model_id).filter(Boolean)
        )];

        let photos = [];
        let models = [];

        if (yearIds.length) {
            const { data: photoData, error: photoError } =
                await window.supabaseClient
                    .from("model_photos")
                    .select("model_year_id, trim_id, url, position")
                    .eq("status", "published")
                    .in("model_year_id", yearIds)
                    .order("position", { ascending: true });

            if (photoError) {
                console.error(
                    "Carzawy: Failed to load car photos:",
                    photoError.message
                );
            } else {
                photos = photoData || [];
            }
        }

        if (modelIds.length) {
            const { data: modelData, error: modelError } =
                await window.supabaseClient
                    .from("models")
                    .select("id, representative_photo_url")
                    .in("id", modelIds);

            if (modelError) {
                console.error(
                    "Carzawy: Failed to load model images:",
                    modelError.message
                );
            } else {
                models = modelData || [];
            }
        }

        const modelImages = new Map(
            models.map(model => [
                model.id,
                model.representative_photo_url
            ])
        );

        cars.forEach(car => {
            const matchingPhoto = photos.find(photo =>
                photo.trim_id === car.trim_id &&
                photo.model_year_id === car.year_id
            );

            const yearPhoto = photos.find(photo =>
                photo.model_year_id === car.year_id
            );

            car.homeImage =
                matchingPhoto?.url ||
                yearPhoto?.url ||
                modelImages.get(car.model_id) ||
                null;
        });

        homeNewCarsCache = cars;

        return homeNewCarsCache;
    })();

    const result = await homeNewCarsLoading;
    homeNewCarsLoading = null;

    return result;
}


/* =========================================
   FORMAT CAR PRICE
========================================= */

function formatHomeCarPrice(price, currency) {
    if (price === null || price === undefined || price === "") {
        return isHomeArabic()
            ? "السعر عند الطلب"
            : "Price on request";
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice)) {
        return isHomeArabic()
            ? "السعر عند الطلب"
            : "Price on request";
    }

    const currencyCode = currency || "EGP";

    try {
        return new Intl.NumberFormat(
            isHomeArabic() ? "ar-EG" : "en-EG",
            {
                style: "currency",
                currency: currencyCode,
                maximumFractionDigits: 0
            }
        ).format(numericPrice);
    } catch {
        return `${numericPrice.toLocaleString()} ${currencyCode}`;
    }
}


/* =========================================
   RENDER NEW CAR CARD
========================================= */

function createHomeCarCard(car) {
    const isArabic = isHomeArabic();

    const card = document.createElement("article");
    card.className = "car-card";
    card.dataset.trimId = car.trim_id;

    const image = document.createElement("img");
    image.className = "car-card-image";
    image.alt = `${car.make_name} ${car.model_name}`;
    image.loading = "lazy";

    if (car.homeImage) {
        image.src = car.homeImage;
    } else {
        image.style.visibility = "hidden";
    }

    image.addEventListener("error", () => {
        image.style.visibility = "hidden";
    });

    const badge = document.createElement("span");
    badge.className = "car-condition-badge";
    badge.textContent = isArabic ? "جديدة" : "NEW";

    const content = document.createElement("div");
    content.className = "car-card-content";

    const brand = document.createElement("span");
    brand.className = "car-brand-name";
    brand.textContent = isArabic
        ? (car.make_name_ar || car.make_name)
        : car.make_name;

    const model = document.createElement("h3");
    model.className = "car-model-year";

    const modelName = isArabic
        ? (car.model_name_ar || car.model_name)
        : car.model_name;

    const trimName = isArabic
        ? (car.trim_name_ar || car.trim_name)
        : car.trim_name;

    model.textContent = `${modelName} ${car.year}`;

    const bottom = document.createElement("div");
    bottom.className = "car-card-bottom";

    const priceContainer = document.createElement("div");

    const priceCaption = document.createElement("span");
    priceCaption.className = "price-caption";
    priceCaption.textContent = isArabic ? "السعر" : "Price";

    const price = document.createElement("strong");
    price.className = "car-price";

    const selectedPrice =
        car.market_price ?? car.official_price;

    price.textContent = formatHomeCarPrice(
        selectedPrice,
        car.currency
    );

    priceContainer.appendChild(priceCaption);
    priceContainer.appendChild(price);

    const arrow = document.createElement("span");
    arrow.className = "car-arrow";
    arrow.textContent = isArabic ? "←" : "→";

    bottom.appendChild(priceContainer);
    bottom.appendChild(arrow);

    content.appendChild(brand);
    content.appendChild(model);

    if (trimName) {
        const trim = document.createElement("span");
        trim.className = "car-trim-name";
        trim.textContent = trimName;
        content.appendChild(trim);
    }

    content.appendChild(bottom);

    card.appendChild(image);
    card.appendChild(badge);
    card.appendChild(content);

    return card;
}


/* =========================================
   RENDER HOME NEW CARS GRID
========================================= */

function renderHomeNewCars(cars) {
    const carsGrid = document.getElementById("home-new-cars-grid");

    if (!carsGrid) return;

    const isArabic = isHomeArabic();

    if (!cars.length) {
        carsGrid.textContent = isArabic
            ? "لا توجد سيارات متاحة حاليًا."
            : "No cars available at the moment.";

        return;
    }

    carsGrid.innerHTML = "";

    cars.forEach(car => {
        carsGrid.appendChild(createHomeCarCard(car));
    });
}


/* =========================================
   LOAD HOME NEW CARS
========================================= */

async function loadHomeNewCars() {
    const carsGrid = document.getElementById("home-new-cars-grid");

    if (!carsGrid || !window.supabaseClient) {
        console.error("Carzawy: New cars container or Supabase client not found.");
        return;
    }

    const cars = await getHomeNewCars();

    if (!cars) {
        carsGrid.textContent = isHomeArabic()
            ? "تعذر تحميل السيارات حاليًا."
            : "Unable to load cars at the moment.";

        return;
    }

    renderHomeNewCars(cars);

    console.log(`Carzawy: Successfully loaded ${cars.length} new cars.`);
}


/* =========================================
   INITIAL LOAD
========================================= */

loadHomeBrands();
loadHomeNewCars();


/* =========================================
   RELOAD DISPLAY ON LANGUAGE CHANGE
========================================= */

window.addEventListener("languageChanged", () => {
    loadHomeBrands();
    loadHomeNewCars();
});


/* =========================================
   UPDATE BRANDS DISPLAY ON RESIZE
========================================= */

let homeBrandsResizeTimer = null;

window.addEventListener("resize", () => {
    clearTimeout(homeBrandsResizeTimer);

    homeBrandsResizeTimer = setTimeout(() => {
        if (homeBrandsCache) {
            renderHomeBrandsGrid(homeBrandsCache);
        }
    }, 150);
});