
/* =========================================
   CARZAWY - NEW CARS CATALOGUE
   Database-driven automotive catalogue
========================================= */

import { renderHeader } from "../../components/header.js";

import {
    initializeLanguage,
    getLanguage
} from "../../core/language.js";

import { initializeTheme } from "../../core/theme.js";


/* =========================================
   CONFIGURATION
========================================= */

const PAGE_SIZE = 12;


/* =========================================
   ELEMENTS
========================================= */

const elements = {
    brandsGrid: document.getElementById("new-cars-brands-grid"),
    carsGrid: document.getElementById("new-cars-grid"),

    searchInput: document.getElementById("new-cars-search-input"),
    searchButton: document.getElementById("new-cars-search-button"),
    suggestions: document.getElementById("new-cars-search-suggestions"),

    resultsCount: document.getElementById("new-cars-results-count"),

    brandFilter: document.getElementById("new-cars-brand-filter"),
    yearFilter: document.getElementById("new-cars-year-filter"),

    bodyFilters: document.getElementById("new-cars-body-filters"),
    categoryList: document.getElementById("new-cars-category-list"),

    minPrice: document.getElementById("new-cars-min-price"),
    maxPrice: document.getElementById("new-cars-max-price"),

    sortSelect: document.getElementById("new-cars-sort-select"),

    resetFilters: document.getElementById("new-cars-reset-filters"),
    applyFilters: document.getElementById("new-cars-apply-filters"),

    activeFilters: document.getElementById("new-cars-active-filters"),

    emptyState: document.getElementById("new-cars-empty-state"),
    emptyReset: document.getElementById("new-cars-empty-reset"),

    pagination: document.getElementById("new-cars-pagination"),

    filtersPanel: document.getElementById("new-cars-filters"),
    mobileOverlay: document.getElementById("new-cars-mobile-overlay"),

    footerYear: document.getElementById("new-cars-footer-year")
};


/* =========================================
   TRANSLATIONS
========================================= */

const translations = {
    en: {
        allCars: "All Cars",
        discover: "Discover by Category",
        exploreBrands: "Explore Brands",
        exploreCars: "Explore New Cars",
        loading: "Loading...",
        loadingBrands: "Loading brands...",
        loadingCars: "Loading available cars...",
        carsAvailable: "Cars Available",
        noCars: "No Cars Found",
        noCarsDescription: "Try changing your search or filters to discover more cars.",
        clearFilters: "Clear Filters",
        viewDetails: "View Details",
        from: "Starting from",
        priceNotAnnounced: "Price not announced",
        unavailable: "Not available",
        year: "Model Year",
        allBrands: "All Brands",
        allYears: "All Years",
        allTypes: "All Cars",
        sedan: "Sedan",
        suv: "SUV",
        hatchback: "Hatchback",
        coupe: "Coupe",
        pickup: "Pickup",
        convertible: "Convertible",
        wagon: "Wagon",
        crossover: "Crossover",
        minPrice: "Min price",
        maxPrice: "Max price",
        reset: "Reset All",
        apply: "Apply Filters",
        sortRecommended: "Recommended",
        sortNameAsc: "Name: A to Z",
        sortNameDesc: "Name: Z to A",
        sortPriceAsc: "Price: Low to High",
        sortPriceDesc: "Price: High to Low",
        sortYearDesc: "Newest Model Year",
        searchPlaceholder: "Search by brand or model...",
        explore: "Explore Cars",
        noResults: "No matching cars found.",
        errorBrands: "Unable to load brands.",
        errorCars: "Unable to load cars.",
        page: "Page",
        previous: "Previous",
        next: "Next",
        noImage: "Image unavailable",
        officialPrice: "Official price",
        priceRange: "Prices in EGP",
        bodyType: "Body Type",
        brand: "Brand",
        category: "Category",
        clearSearch: "Clear search",
        all: "All"
    },

    ar: {
        allCars: "كل السيارات",
        discover: "اكتشف حسب نوع السيارة",
        exploreBrands: "اكتشف الماركات",
        exploreCars: "اكتشف السيارات الجديدة",
        loading: "جاري التحميل...",
        loadingBrands: "جاري تحميل الماركات...",
        loadingCars: "جاري تحميل السيارات...",
        carsAvailable: "سيارة متاحة",
        noCars: "لا توجد سيارات",
        noCarsDescription: "جرّب تغيير البحث أو الفلاتر لعرض سيارات أخرى.",
        clearFilters: "مسح الفلاتر",
        viewDetails: "عرض التفاصيل",
        from: "يبدأ السعر من",
        priceNotAnnounced: "السعر غير معلن",
        unavailable: "غير متاح",
        year: "سنة الموديل",
        allBrands: "كل الماركات",
        allYears: "كل السنوات",
        allTypes: "كل السيارات",
        sedan: "سيدان",
        suv: "SUV",
        hatchback: "هاتشباك",
        coupe: "كوبيه",
        pickup: "بيك أب",
        convertible: "مكشوفة",
        wagon: "ستيشن",
        crossover: "كروس أوفر",
        minPrice: "أقل سعر",
        maxPrice: "أعلى سعر",
        reset: "إعادة ضبط الفلاتر",
        apply: "تطبيق الفلاتر",
        sortRecommended: "الترتيب المقترح",
        sortNameAsc: "الاسم: أ إلى ي",
        sortNameDesc: "الاسم: ي إلى أ",
        sortPriceAsc: "السعر: من الأقل للأعلى",
        sortPriceDesc: "السعر: من الأعلى للأقل",
        sortYearDesc: "أحدث سنة موديل",
        searchPlaceholder: "ابحث باسم الماركة أو الموديل...",
        explore: "استكشف السيارات",
        noResults: "لم يتم العثور على سيارات مطابقة.",
        errorBrands: "تعذر تحميل الماركات.",
        errorCars: "تعذر تحميل السيارات.",
        page: "صفحة",
        previous: "السابق",
        next: "التالي",
        noImage: "الصورة غير متاحة",
        officialPrice: "السعر الرسمي",
        priceRange: "الأسعار بالجنيه المصري",
        bodyType: "نوع السيارة",
        brand: "الماركة",
        category: "الفئة",
        clearSearch: "مسح البحث",
        all: "الكل"
    }
};


/* =========================================
   STATE
========================================= */

let allBrands = [];
let allCars = [];

let filteredCars = [];

let selectedCategory = "all";
let currentPage = 1;
let currentView = "grid";

let searchTerm = "";

let appliedFilters = {
    brand: "all",
    year: "all",
    bodyTypes: [],
    minPrice: null,
    maxPrice: null
};

let searchTimer = null;
let isLoading = false;


/* =========================================
   HELPERS
========================================= */

function currentLanguage() {
    const language = typeof getLanguage === "function"
        ? getLanguage()
        : document.documentElement.lang;

    return String(language || "en").toLowerCase().startsWith("ar")
        ? "ar"
        : "en";
}


function t(key) {
    return translations[currentLanguage()][key] || key;
}


function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}


function localizedName(item, field = "name") {
    if (!item) return "";

    const lang = currentLanguage();

    return lang === "ar"
        ? (item[`${field}_ar`] || item[field] || "")
        : (item[field] || item[`${field}_ar`] || "");
}


function normalizeBodyType(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, "");
}


function bodyTypeLabel(value) {
    const normalized = normalizeBodyType(value);

    const types = {
        sedan: "sedan",
        suv: "suv",
        hatchback: "hatchback",
        coupe: "coupe",
        pickup: "pickup",
        convertible: "convertible",
        wagon: "wagon",
        estate: "wagon",
        crossover: "crossover"
    };

    return types[normalized]
        ? t(types[normalized])
        : String(value || "");
}


function formatPrice(value, currency = "EGP") {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const number = Number(value);

    if (!Number.isFinite(number)) return null;

    try {
        return new Intl.NumberFormat(
            currentLanguage() === "ar" ? "ar-EG" : "en-EG",
            {
                style: "currency",
                currency: currency || "EGP",
                maximumFractionDigits: 0
            }
        ).format(number);

    } catch (error) {
        return new Intl.NumberFormat(
            currentLanguage() === "ar" ? "ar-EG" : "en-EG",
            {
                maximumFractionDigits: 0
            }
        ).format(number) + " EGP";
    }
}


function getCarUrl(car) {
    return `/pages/cars/model.html?model_id=${encodeURIComponent(car.id)}`;
}


function getBrandUrl(brand) {
    return `/pages/cars/brand.html?slug=${encodeURIComponent(brand.slug)}`;
}


function getCarSearchText(car) {
    return [
        car.name,
        car.name_ar,
        car.brand?.name,
        car.brand?.name_ar
    ].filter(Boolean).join(" ").toLowerCase();
}


function formatNumber(value) {
    return new Intl.NumberFormat(
        currentLanguage() === "ar" ? "ar-EG" : "en-EG"
    ).format(value);
}


function uniqueValues(values) {
    return [...new Set(values.filter(value =>
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
    ))];
}


/* =========================================
   LOAD DATA
========================================= */

async function loadCatalogueData() {
    const supabase = window.supabaseClient;

    if (!supabase) {
        throw new Error("Supabase client is not available.");
    }

    isLoading = true;

    renderLoading();


    // 1. Load active brands

    const { data: brands, error: brandsError } = await supabase
        .from("makes")
        .select(`
            id,
            slug,
            name,
            name_ar,
            logo_url,
            is_active
        `)
        .eq("is_active", true)
        .order("name", { ascending: true });

    if (brandsError) {
        throw brandsError;
    }

    const brandRows = brands || [];

    const brandMap = new Map(
        brandRows.map(brand => [String(brand.id), brand])
    );


    // 2. Load visible models

    const { data: models, error: modelsError } = await supabase
        .from("models")
        .select(`
            id,
            name,
            name_ar,
            make_id,
            representative_photo_url,
            hidden
        `)
        .eq("hidden", false)
        .order("sort_name", { ascending: true });

    if (modelsError) {
        throw modelsError;
    }

    const modelRows = (models || []).filter(model =>
        brandMap.has(String(model.make_id))
    );

    if (!modelRows.length) {
        allBrands = [];
        allCars = [];

        finishLoading();
        return;
    }


    // 3. Load active model years

    const modelIds = modelRows.map(model => model.id);

    const { data: years, error: yearsError } = await supabase
        .from("model_years")
        .select(`
            id,
            model_id,
            year,
            generation,
            facelift,
            body_type,
            is_active
        `)
        .in("model_id", modelIds)
        .eq("is_active", true)
        .order("year", { ascending: false });

    if (yearsError) {
        throw yearsError;
    }

    const yearRows = years || [];

    if (!yearRows.length) {
        allBrands = [];
        allCars = [];

        finishLoading();
        return;
    }


    // 4. Load active trims

    const yearIds = yearRows.map(year => year.id);

    const { data: trims, error: trimsError } = await supabase
        .from("model_trims")
        .select(`
            id,
            model_year_id,
            name,
            name_ar,
            official_price,
            currency_code,
            is_active
        `)
        .in("model_year_id", yearIds)
        .eq("is_active", true);

    if (trimsError) {
        throw trimsError;
    }

    const trimRows = trims || [];

    const trimsByYear = new Map();

    trimRows.forEach(trim => {
        const key = String(trim.model_year_id);

        if (!trimsByYear.has(key)) {
            trimsByYear.set(key, []);
        }

        trimsByYear.get(key).push(trim);
    });


    // 5. Load market prices

    const trimIds = trimRows.map(trim => trim.id);

    let marketPricesByTrim = new Map();

    if (trimIds.length) {
        const { data: marketPrices, error: marketError } = await supabase
            .from("car_market_prices")
            .select(`
                trim_id,
                average_price
            `)
            .in("trim_id", trimIds);

        if (marketError) {
            throw marketError;
        }

        (marketPrices || []).forEach(price => {
            marketPricesByTrim.set(
                String(price.trim_id),
                price
            );
        });
    }


    // 6. Group years by model

    const yearsByModel = new Map();

    yearRows.forEach(year => {
        const yearTrims = trimsByYear.get(String(year.id)) || [];

        // Ignore years without active trims
        if (!yearTrims.length) return;

        const key = String(year.model_id);

        if (!yearsByModel.has(key)) {
            yearsByModel.set(key, []);
        }

        yearsByModel.get(key).push({
            ...year,
            trims: yearTrims
        });
    });


    // 7. Build one catalogue card per model

    allCars = modelRows
        .map(model => {

            const modelYears = yearsByModel.get(String(model.id)) || [];

            if (!modelYears.length) return null;

            modelYears.sort((a, b) =>
                Number(b.year) - Number(a.year)
            );

            const latestYear = modelYears[0];

            const officialPrices = latestYear.trims
                .map(trim => {
                    const price = Number(trim.official_price);

                    if (
                        trim.official_price === null ||
                        trim.official_price === undefined ||
                        !Number.isFinite(price) ||
                        price <= 0
                    ) {
                        return null;
                    }

                    return {
                        price,
                        currency: trim.currency_code || "EGP"
                    };
                })
                .filter(Boolean);

            officialPrices.sort((a, b) => a.price - b.price);

            const startingPrice = officialPrices[0] || null;

            const brand = brandMap.get(String(model.make_id));

            const marketValues = latestYear.trims
                .map(trim => {
                    const market = marketPricesByTrim.get(String(trim.id));

                    return market?.average_price
                        ? Number(market.average_price)
                        : null;
                })
                .filter(value =>
                    Number.isFinite(value) && value > 0
                );

            return {
                ...model,
                brand,
                years: modelYears,
                latestYear,
                bodyType: latestYear.body_type || null,
                startingPrice,
                marketStartingPrice: marketValues.length
                    ? Math.min(...marketValues)
                    : null
            };
        })
        .filter(Boolean);


    // 8. Keep only brands with catalogue models

    const usedBrandIds = new Set(
        allCars.map(car => String(car.make_id))
    );

    allBrands = brandRows.filter(brand =>
        usedBrandIds.has(String(brand.id))
    );


    // 9. Render catalogue

    finishLoading();

    console.log("Carzawy New Cars - Brands:", allBrands);
    console.log("Carzawy New Cars - Models:", allCars);
}


/* =========================================
   LOADING STATE
========================================= */

function renderLoading() {
    elements.brandsGrid.innerHTML = `
        <div class="new-cars-loading">
            <span class="new-cars-loader"></span>
            <p>${escapeHtml(t("loadingBrands"))}</p>
        </div>
    `;

    elements.carsGrid.innerHTML = `
        <div class="new-cars-loading">
            <span class="new-cars-loader"></span>
            <p>${escapeHtml(t("loadingCars"))}</p>
        </div>
    `;
}


function finishLoading() {
    isLoading = false;

    renderBrands();
    initializeDynamicFilters();
    renderCars();
}


/* =========================================
   BRANDS
========================================= */

function renderBrands() {
    if (!allBrands.length) {
        elements.brandsGrid.innerHTML = `
            <div class="new-cars-loading">
                <p>${escapeHtml(t("errorBrands"))}</p>
            </div>
        `;

        return;
    }

    elements.brandsGrid.innerHTML = allBrands.map(brand => {
        const brandName = localizedName(brand);

        return `
            <a
                class="new-cars-brand-card"
                href="${getBrandUrl(brand)}"
                aria-label="${escapeHtml(brandName)}"
            >
                <div class="new-cars-brand-logo">
                    ${
                        brand.logo_url
                            ? `
                                <img
                                    src="${escapeHtml(brand.logo_url)}"
                                    alt="${escapeHtml(brandName)}"
                                    loading="lazy"
                                    onerror="this.style.display='none'"
                                >
                            `
                            : `<span>${escapeHtml(brandName)}</span>`
                    }
                </div>

                <span class="new-cars-brand-name">
                    ${escapeHtml(brandName)}
                </span>
            </a>
        `;
    }).join("");
}


/* =========================================
   DYNAMIC FILTERS
========================================= */

function initializeDynamicFilters() {

    // Brands

    elements.brandFilter.innerHTML = `
        <option value="all">${escapeHtml(t("allBrands"))}</option>
        ${allBrands.map(brand => `
            <option value="${escapeHtml(brand.id)}">
                ${escapeHtml(localizedName(brand))}
            </option>
        `).join("")}
    `;


    // Available years

    const years = uniqueValues(
        allCars.flatMap(car =>
            car.years.map(year => year.year)
        )
    ).sort((a, b) => Number(b) - Number(a));

    elements.yearFilter.innerHTML = `
        <option value="all">${escapeHtml(t("allYears"))}</option>
        ${years.map(year => `
            <option value="${escapeHtml(year)}">
                ${escapeHtml(year)}
            </option>
        `).join("")}
    `;


    // Available body types

    const bodyTypes = uniqueValues(
        allCars.map(car => car.bodyType)
    );

    elements.bodyFilters.innerHTML = bodyTypes.map(type => {
        const normalized = normalizeBodyType(type);

        return `
            <label>
                <input
                    type="checkbox"
                    value="${escapeHtml(normalized)}"
                >
                <span>${escapeHtml(bodyTypeLabel(type))}</span>
            </label>
        `;
    }).join("");


    // Quick categories

    const categoryMap = new Map();

    bodyTypes.forEach(type => {
        const normalized = normalizeBodyType(type);

        if (!categoryMap.has(normalized)) {
            categoryMap.set(normalized, type);
        }
    });

    const categoryOrder = [
        "sedan",
        "suv",
        "hatchback",
        "coupe",
        "pickup",
        "convertible",
        "wagon",
        "crossover"
    ];

    const orderedTypes = [...categoryMap.entries()].sort((a, b) => {
        const aIndex = categoryOrder.indexOf(a[0]);
        const bIndex = categoryOrder.indexOf(b[0]);

        return (
            (aIndex === -1 ? 999 : aIndex) -
            (bIndex === -1 ? 999 : bIndex)
        );
    });

    elements.categoryList.innerHTML = `
        <button
            class="new-cars-category active"
            type="button"
            data-body-type="all"
        >
            <span class="category-icon">✦</span>
            <span>${escapeHtml(t("allCars"))}</span>
        </button>

        ${orderedTypes.map(([normalized, original]) => `
            <button
                class="new-cars-category"
                type="button"
                data-body-type="${escapeHtml(normalized)}"
            >
                <span class="category-icon">◇</span>
                <span>${escapeHtml(bodyTypeLabel(original))}</span>
            </button>
        `).join("")}
    `;


    // Localized static controls

    elements.searchInput.placeholder = t("searchPlaceholder");
    elements.searchButton.textContent = t("explore");
    elements.resetFilters.textContent = t("reset");
    elements.applyFilters.textContent = t("apply");
    elements.emptyReset.textContent = t("clearFilters");
    elements.minPrice.placeholder = t("minPrice");
    elements.maxPrice.placeholder = t("maxPrice");

    const sortOptions = {
        recommended: "sortRecommended",
        "name-asc": "sortNameAsc",
        "name-desc": "sortNameDesc",
        "price-asc": "sortPriceAsc",
        "price-desc": "sortPriceDesc",
        "year-desc": "sortYearDesc"
    };

    [...elements.sortSelect.options].forEach(option => {
        option.textContent = t(sortOptions[option.value] || "sortRecommended");
    });
}


/* =========================================
   SEARCH
========================================= */

function handleSearch(value) {
    searchTerm = String(value || "").trim().toLowerCase();

    currentPage = 1;

    renderCars();
    renderSearchSuggestions();
}


function renderSearchSuggestions() {
    const query = searchTerm;

    if (!query || query.length < 2) {
        elements.suggestions.hidden = true;
        elements.suggestions.innerHTML = "";
        return;
    }

    const matches = allCars
        .filter(car => getCarSearchText(car).includes(query))
        .slice(0, 6);

    if (!matches.length) {
        elements.suggestions.hidden = true;
        elements.suggestions.innerHTML = "";
        return;
    }

    elements.suggestions.innerHTML = matches.map(car => `
        <a
            href="${getCarUrl(car)}"
            class="new-cars-suggestion-item"
        >
            <span>${escapeHtml(localizedName(car))}</span>
            <small>${escapeHtml(localizedName(car.brand))}</small>
        </a>
    `).join("");

    elements.suggestions.hidden = false;
}


/* =========================================
   FILTERING
========================================= */

function applyCurrentFilters() {

    let results = [...allCars];


    // Search

    if (searchTerm) {
        results = results.filter(car =>
            getCarSearchText(car).includes(searchTerm)
        );
    }


    // Brand

    if (appliedFilters.brand !== "all") {
        results = results.filter(car =>
            String(car.make_id) === String(appliedFilters.brand)
        );
    }


    // Model year

    if (appliedFilters.year !== "all") {
        results = results.filter(car =>
            car.years.some(year =>
                String(year.year) === String(appliedFilters.year)
            )
        );
    }


    // Body type

    if (selectedCategory !== "all") {
        results = results.filter(car =>
            normalizeBodyType(car.bodyType) === selectedCategory
        );
    }

    if (appliedFilters.bodyTypes.length) {
        results = results.filter(car =>
            appliedFilters.bodyTypes.includes(
                normalizeBodyType(car.bodyType)
            )
        );
    }


    // Price range

    if (appliedFilters.minPrice !== null) {
        results = results.filter(car =>
            car.startingPrice &&
            car.startingPrice.price >= appliedFilters.minPrice
        );
    }

    if (appliedFilters.maxPrice !== null) {
        results = results.filter(car =>
            car.startingPrice &&
            car.startingPrice.price <= appliedFilters.maxPrice
        );
    }


    // Sorting

    const sort = elements.sortSelect.value;

    if (sort === "name-asc") {
        results.sort((a, b) =>
            localizedName(a).localeCompare(
                localizedName(b),
                currentLanguage()
            )
        );

    } else if (sort === "name-desc") {
        results.sort((a, b) =>
            localizedName(b).localeCompare(
                localizedName(a),
                currentLanguage()
            )
        );

    } else if (sort === "price-asc") {
        results.sort((a, b) =>
            (a.startingPrice?.price ?? Infinity) -
            (b.startingPrice?.price ?? Infinity)
        );

    } else if (sort === "price-desc") {
        results.sort((a, b) =>
            (b.startingPrice?.price ?? -Infinity) -
            (a.startingPrice?.price ?? -Infinity)
        );

    } else if (sort === "year-desc") {
        results.sort((a, b) =>
            Number(b.latestYear.year) -
            Number(a.latestYear.year)
        );
    }


    filteredCars = results;

    return results;
}


/* =========================================
   CARDS
========================================= */

function renderCarCard(car) {

    const modelName = localizedName(car);
    const brandName = localizedName(car.brand);

    const imageUrl = car.representative_photo_url;

    const year = car.latestYear.year;

    const bodyType = car.bodyType
        ? bodyTypeLabel(car.bodyType)
        : null;

    const price = car.startingPrice
        ? formatPrice(
            car.startingPrice.price,
            car.startingPrice.currency
        )
        : null;

    return `
        <a
            href="${getCarUrl(car)}"
            class="new-cars-car-card"
            aria-label="${escapeHtml(brandName)} ${escapeHtml(modelName)}"
        >

            <div class="new-cars-car-image">

                ${
                    imageUrl
                        ? `
                            <img
                                src="${escapeHtml(imageUrl)}"
                                alt="${escapeHtml(brandName)} ${escapeHtml(modelName)}"
                                loading="lazy"
                                onerror="this.style.display='none'"
                            >
                        `
                        : ""
                }

                <span class="new-cars-car-brand">
                    ${escapeHtml(brandName)}
                </span>

            </div>

            <div class="new-cars-car-content">

                <h3 class="new-cars-car-title">
                    ${escapeHtml(modelName)}
                </h3>

                <p class="new-cars-car-subtitle">
                    ${escapeHtml(brandName)} · ${escapeHtml(year)}
                </p>

                <div class="new-cars-car-meta">

                    <span>
                        ${escapeHtml(t("year"))}: ${escapeHtml(year)}
                    </span>

                    ${
                        bodyType
                            ? `<span>${escapeHtml(bodyType)}</span>`
                            : ""
                    }

                    <span>
                        ${escapeHtml(car.latestYear.trims.length)}
                        ${currentLanguage() === "ar" ? "فئات" : "Trims"}
                    </span>

                </div>

                <div class="new-cars-car-price">

                    <div>
                        <small>
                            ${escapeHtml(price ? t("from") : t("officialPrice"))}
                        </small>

                        <strong>
                            ${escapeHtml(price || t("priceNotAnnounced"))}
                        </strong>
                    </div>

                    <span class="car-arrow">→</span>

                </div>

            </div>

        </a>
    `;
}


/* =========================================
   RENDER CARS
========================================= */

function renderCars() {

    const results = applyCurrentFilters();

    const total = results.length;

    elements.resultsCount.textContent = formatNumber(total);

    elements.emptyState.hidden = total > 0;

    if (!total) {
        elements.carsGrid.innerHTML = "";
        elements.pagination.innerHTML = "";

        elements.emptyState.querySelector("h3").textContent = t("noCars");
        elements.emptyState.querySelector("p").textContent =
            t("noCarsDescription");

        renderActiveFilters();

        return;
    }


    const totalPages = Math.ceil(total / PAGE_SIZE);

    currentPage = Math.min(currentPage, totalPages);

    const start = (currentPage - 1) * PAGE_SIZE;

    const pageCars = results.slice(start, start + PAGE_SIZE);

    elements.carsGrid.classList.toggle(
        "list-view",
        currentView === "list"
    );

    elements.carsGrid.innerHTML = pageCars
        .map(renderCarCard)
        .join("");

    renderPagination(totalPages);
    renderActiveFilters();
}


/* =========================================
   PAGINATION
========================================= */

function renderPagination(totalPages) {

    if (totalPages <= 1) {
        elements.pagination.innerHTML = "";
        return;
    }

    let buttons = "";

    buttons += `
        <button
            type="button"
            data-page="${currentPage - 1}"
            ${currentPage === 1 ? "disabled" : ""}
        >
            ${escapeHtml(t("previous"))}
        </button>
    `;

    for (let page = 1; page <= totalPages; page++) {
        buttons += `
            <button
                type="button"
                data-page="${page}"
                class="${page === currentPage ? "active" : ""}"
            >
                ${page}
            </button>
        `;
    }

    buttons += `
        <button
            type="button"
            data-page="${currentPage + 1}"
            ${currentPage === totalPages ? "disabled" : ""}
        >
            ${escapeHtml(t("next"))}
        </button>
    `;

    elements.pagination.innerHTML = buttons;

    elements.pagination.querySelectorAll("[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            const page = Number(button.dataset.page);

            if (
                !Number.isFinite(page) ||
                page < 1 ||
                page > totalPages
            ) {
                return;
            }

            currentPage = page;

            renderCars();

            document.getElementById("all-new-cars").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    });
}


/* =========================================
   ACTIVE FILTER TAGS
========================================= */

function renderActiveFilters() {

    const tags = [];

    if (searchTerm) {
        tags.push({
            label: `${t("clearSearch")}: ${searchTerm}`,
            action: "search"
        });
    }

    if (appliedFilters.brand !== "all") {
        const brand = allBrands.find(item =>
            String(item.id) === String(appliedFilters.brand)
        );

        if (brand) {
            tags.push({
                label: localizedName(brand),
                action: "brand"
            });
        }
    }

    if (appliedFilters.year !== "all") {
        tags.push({
            label: appliedFilters.year,
            action: "year"
        });
    }

    if (selectedCategory !== "all") {
        tags.push({
            label: bodyTypeLabel(selectedCategory),
            action: "category"
        });
    }

    elements.activeFilters.innerHTML = tags.map(tag => `
        <button
            type="button"
            class="new-cars-filter-tag"
            data-remove-filter="${escapeHtml(tag.action)}"
        >
            ${escapeHtml(tag.label)}
            <span>×</span>
        </button>
    `).join("");

    elements.activeFilters.querySelectorAll("[data-remove-filter]").forEach(button => {
        button.addEventListener("click", () => {
            const action = button.dataset.removeFilter;

            if (action === "search") {
                searchTerm = "";
                elements.searchInput.value = "";
            }

            if (action === "brand") {
                appliedFilters.brand = "all";
                elements.brandFilter.value = "all";
            }

            if (action === "year") {
                appliedFilters.year = "all";
                elements.yearFilter.value = "all";
            }

            if (action === "category") {
                selectedCategory = "all";

                elements.categoryList
                    .querySelectorAll("[data-body-type]")
                    .forEach(item => {
                        item.classList.toggle(
                            "active",
                            item.dataset.bodyType === "all"
                        );
                    });
            }

            currentPage = 1;
            renderCars();
        });
    });
}


/* =========================================
   RESET FILTERS
========================================= */

function resetAllFilters() {

    searchTerm = "";
    selectedCategory = "all";

    appliedFilters = {
        brand: "all",
        year: "all",
        bodyTypes: [],
        minPrice: null,
        maxPrice: null
    };

    elements.searchInput.value = "";
    elements.brandFilter.value = "all";
    elements.yearFilter.value = "all";

    elements.minPrice.value = "";
    elements.maxPrice.value = "";

    elements.sortSelect.value = "recommended";

    elements.bodyFilters
        .querySelectorAll("input[type='checkbox']")
        .forEach(input => {
            input.checked = false;
        });

    elements.categoryList
        .querySelectorAll("[data-body-type]")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.bodyType === "all"
            );
        });

    elements.suggestions.hidden = true;

    currentPage = 1;

    renderCars();
}


/* =========================================
   FILTER APPLICATION
========================================= */

function applyFilters() {

    appliedFilters.brand = elements.brandFilter.value;
    appliedFilters.year = elements.yearFilter.value;

    appliedFilters.bodyTypes = [
        ...elements.bodyFilters.querySelectorAll(
            "input[type='checkbox']:checked"
        )
    ].map(input => normalizeBodyType(input.value));

    const minValue = Number(elements.minPrice.value);
    const maxValue = Number(elements.maxPrice.value);

    appliedFilters.minPrice =
        elements.minPrice.value !== "" &&
        Number.isFinite(minValue)
            ? minValue
            : null;

    appliedFilters.maxPrice =
        elements.maxPrice.value !== "" &&
        Number.isFinite(maxValue)
            ? maxValue
            : null;

    currentPage = 1;

    renderCars();
}


/* =========================================
   QUICK CATEGORY
========================================= */

function initializeCategoryEvents() {

    elements.categoryList.addEventListener("click", event => {
        const button = event.target.closest("[data-body-type]");

        if (!button) return;

        selectedCategory = button.dataset.bodyType;

        elements.categoryList
            .querySelectorAll("[data-body-type]")
            .forEach(item => {
                item.classList.toggle(
                    "active",
                    item === button
                );
            });

        currentPage = 1;

        renderCars();

        document.getElementById("all-new-cars").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
}


/* =========================================
   VIEW SWITCH
========================================= */

function initializeViewEvents() {

    document.querySelectorAll(".new-cars-view-switch [data-view]")
        .forEach(button => {

            button.addEventListener("click", () => {

                currentView = button.dataset.view;

                document.querySelectorAll(
                    ".new-cars-view-switch [data-view]"
                ).forEach(item => {
                    item.classList.toggle(
                        "active",
                        item === button
                    );
                });

                renderCars();
            });

        });
}


/* =========================================
   MOBILE FILTERS
========================================= */

function openMobileFilters() {
    if (window.innerWidth > 680) return;

    elements.filtersPanel.classList.add("mobile-open");
    elements.mobileOverlay.classList.add("active");

    document.body.style.overflow = "hidden";
}


function closeMobileFilters() {
    elements.filtersPanel.classList.remove("mobile-open");
    elements.mobileOverlay.classList.remove("active");

    document.body.style.overflow = "";
}


/* =========================================
   SEARCH EVENTS
========================================= */

function initializeSearchEvents() {

    elements.searchInput.addEventListener("input", event => {

        clearTimeout(searchTimer);

        const value = event.target.value;

        searchTimer = setTimeout(() => {
            handleSearch(value);
        }, 180);

    });


    elements.searchButton.addEventListener("click", () => {

        handleSearch(elements.searchInput.value);

        elements.suggestions.hidden = true;

        document.getElementById("all-new-cars").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });


    elements.searchInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            event.preventDefault();

            handleSearch(elements.searchInput.value);

            elements.suggestions.hidden = true;
        }

        if (event.key === "Escape") {
            elements.suggestions.hidden = true;
        }

    });


    document.addEventListener("click", event => {

        if (!event.target.closest("#new-cars-search")) {
            elements.suggestions.hidden = true;
        }

    });

}


/* =========================================
   GENERAL EVENTS
========================================= */

function initializeEvents() {

    initializeSearchEvents();

    initializeCategoryEvents();

    initializeViewEvents();


    elements.sortSelect.addEventListener("change", () => {
        currentPage = 1;
        renderCars();
    });


    elements.applyFilters.addEventListener("click", () => {
        applyFilters();
        closeMobileFilters();
    });


    elements.resetFilters.addEventListener("click", resetAllFilters);

    elements.emptyReset.addEventListener("click", resetAllFilters);


    elements.mobileOverlay.addEventListener("click", closeMobileFilters);


    window.addEventListener("resize", () => {
        if (window.innerWidth > 680) {
            closeMobileFilters();
        }
    });


    elements.footerYear.textContent = new Date().getFullYear();


    // Open mobile filters when clicking the results toolbar filter area
    // The filter panel itself remains available on desktop.
}


/* =========================================
   LANGUAGE REFRESH
========================================= */

function refreshLanguage() {

    document.documentElement.lang = currentLanguage();

    document.documentElement.dir =
        currentLanguage() === "ar" ? "rtl" : "ltr";

    initializeDynamicFilters();

    renderBrands();

    renderCars();
}


/* =========================================
   ERROR HANDLING
========================================= */

function showPageError(error) {

    console.error("Carzawy New Cars:", error);

    elements.brandsGrid.innerHTML = `
        <div class="new-cars-loading">
            <p>${escapeHtml(t("errorBrands"))}</p>
        </div>
    `;

    elements.carsGrid.innerHTML = `
        <div class="new-cars-loading">
            <p>${escapeHtml(t("errorCars"))}</p>
        </div>
    `;

    elements.resultsCount.textContent = "0";

    elements.emptyState.hidden = true;
}


/* =========================================
   INITIALIZE
========================================= */

async function initializeNewCarsPage() {

    initializeTheme();
    initializeLanguage();
    renderHeader();

    document.documentElement.lang = currentLanguage();
    document.documentElement.dir =
        currentLanguage() === "ar" ? "rtl" : "ltr";

    initializeEvents();

    try {

        await loadCatalogueData();

    } catch (error) {

        showPageError(error);

    }
}


/* =========================================
   LANGUAGE CHANGE
========================================= */

window.addEventListener("languageChanged", () => {
    refreshLanguage();
});


/* =========================================
   START
========================================= */

initializeNewCarsPage();