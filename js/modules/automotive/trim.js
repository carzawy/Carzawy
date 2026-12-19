
/* =========================================
   CARZAWY - TRIM DETAILS MODULE
   Database-driven car specifications,
   equipment, images and prices
========================================= */

import { renderHeader } from "../../components/header.js";

import {
    initializeLanguage,
    getLanguage
} from "../../core/language.js";

import { initializeTheme } from "../../core/theme.js";

/* =========================================
   ELEMENTS & PARAMETERS
========================================= */

const params = new URLSearchParams(window.location.search);
const trimId = params.get("trim_id");

const content = document.getElementById("trim-content");
const errorBox = document.getElementById("trim-error");

const specificationsContainer =
    document.getElementById("trim-specifications");

const equipmentContainer =
    document.getElementById("trim-equipment");

const thumbnailsContainer =
    document.getElementById("trim-gallery-thumbnails");

/* =========================================
   TRANSLATIONS
========================================= */

const translations = {
    en: {
        home: "Home",
        backHome: "Back to Home",
        imagesUnavailable: "Images will appear here when available",
        exterior: "Exterior",
        interior: "Interior",
        pricing: "PRICING",
        priceOverview: "Price Overview",
        officialPrice: "Official Price",
        marketAverage: "Egyptian Market Average",
        officialPriceNote: "Manufacturer / dealer price",
        marketPriceNote: "Average market listing price",
        priceDisclaimer: "Prices are based on the latest available database records. Market averages may vary depending on vehicle condition and specifications.",
        technicalData: "TECHNICAL DATA",
        specifications: "Specifications",
        specificationsDescription: "Detailed technical information for this configuration.",
        features: "FEATURES & EQUIPMENT",
        equipment: "Equipment & Features",
        equipmentDescription: "Standard and available equipment for this trim.",
        unavailable: "Not available",
        notAnnounced: "Not announced",
        noEquipment: "No equipment information has been added yet.",
        noSpecifications: "No specifications available.",
        noImages: "No images available.",
        image: "Image",
        loading: "Loading...",
        imageLoadError: "Unable to load image",
        errorTitle: "Unable to load car details",
        errorText: "Something went wrong while loading the data. Please try again.",
        invalidTrim: "No car trim was selected.",
        notFound: "This trim does not exist or is currently unavailable.",
        engine: "Engine",
        performance: "Performance",
        transmission: "Transmission & Drivetrain",
        fuel: "Fuel & Consumption",
        dimensions: "Dimensions & Capacity",
        general: "General Information",
        engineType: "Engine",
        displacement: "Engine Capacity",
        cylinders: "Cylinders",
        aspiration: "Aspiration",
        fuelType: "Fuel Type",
        power: "Power",
        torque: "Torque",
        gearbox: "Transmission",
        gears: "Gears",
        drivetrain: "Drivetrain",
        acceleration: "0–100 km/h",
        topSpeed: "Top Speed",
        consumption: "Fuel Consumption",
        tank: "Fuel Tank Capacity",
        length: "Length",
        width: "Width",
        height: "Height",
        wheelbase: "Wheelbase",
        groundClearance: "Ground Clearance",
        boot: "Boot Capacity",
        weight: "Car Weight",
        seats: "Seats",
        hp: "hp",
        nm: "Nm",
        cc: "cc",
        kmh: "km/h",
        liters: "L",
        l100: "L/100 km",
        mm: "mm",
        kg: "kg",
        cylindersUnit: "cylinders",
        gearsUnit: "gears",
        seatsUnit: "seats",
        yes: "Yes",
        no: "No"
    },

    ar: {
        home: "الرئيسية",
        backHome: "العودة للرئيسية",
        imagesUnavailable: "ستظهر الصور هنا عند إضافتها",
        exterior: "الصور الخارجية",
        interior: "الصور الداخلية",
        pricing: "الأسعار",
        priceOverview: "نظرة عامة على الأسعار",
        officialPrice: "السعر الرسمي",
        marketAverage: "متوسط سعر السوق المصري",
        officialPriceNote: "سعر الوكيل أو الشركة",
        marketPriceNote: "متوسط أسعار السوق",
        priceDisclaimer: "الأسعار وفقًا لأحدث البيانات المتاحة في قاعدة البيانات. وقد تختلف متوسطات السوق حسب حالة السيارة ومواصفاتها.",
        technicalData: "المواصفات الفنية",
        specifications: "مواصفات السيارة",
        specificationsDescription: "جميع البيانات الفنية الخاصة بهذه الفئة.",
        features: "التجهيزات والكماليات",
        equipment: "التجهيزات والكماليات",
        equipmentDescription: "التجهيزات القياسية والمتاحة لهذه الفئة.",
        unavailable: "غير متاح",
        notAnnounced: "غير معلن",
        noEquipment: "لم تتم إضافة بيانات الكماليات حتى الآن.",
        noSpecifications: "لا توجد مواصفات متاحة.",
        noImages: "لا توجد صور متاحة.",
        image: "صورة",
        loading: "جاري تحميل الصورة...",
        imageLoadError: "تعذر تحميل الصورة",
        errorTitle: "تعذر تحميل بيانات السيارة",
        errorText: "حدث خطأ أثناء تحميل البيانات. حاول مرة أخرى.",
        invalidTrim: "لم يتم تحديد فئة السيارة.",
        notFound: "هذه الفئة غير موجودة أو غير متاحة حاليًا.",
        engine: "المحرك",
        performance: "الأداء",
        transmission: "ناقل الحركة ونظام الدفع",
        fuel: "الوقود والاستهلاك",
        dimensions: "الأبعاد والسعة",
        general: "معلومات عامة",
        engineType: "المحرك",
        displacement: "سعة المحرك",
        cylinders: "عدد الأسطوانات",
        aspiration: "نظام السحب",
        fuelType: "نوع الوقود",
        power: "القوة",
        torque: "العزم",
        gearbox: "ناقل الحركة",
        gears: "عدد السرعات",
        drivetrain: "نظام الدفع",
        acceleration: "التسارع 0–100 كم/س",
        topSpeed: "السرعة القصوى",
        consumption: "استهلاك الوقود",
        tank: "سعة خزان الوقود",
        length: "الطول",
        width: "العرض",
        height: "الارتفاع",
        wheelbase: "قاعدة العجلات",
        groundClearance: "الخلوص الأرضي",
        boot: "سعة صندوق الأمتعة",
        weight: "الوزن",
        seats: "عدد المقاعد",
        hp: "حصان",
        nm: "نيوتن.متر",
        cc: "سم³",
        kmh: "كم/س",
        liters: "لتر",
        l100: "لتر/100 كم",
        mm: "مم",
        kg: "كجم",
        cylindersUnit: "أسطوانات",
        gearsUnit: "سرعات",
        seatsUnit: "مقاعد",
        yes: "نعم",
        no: "لا"
    }
};

/* =========================================
   SPECIFICATION DEFINITIONS
   Same structure for every car
========================================= */

const specificationGroups = [
    {
        key: "engine",
        fields: [
            ["engine", "engineType", ""],
            ["engine_capacity_cc", "displacement", "cc"],
            ["engine_cylinders", "cylinders", "cylindersUnit"],
            ["aspiration", "aspiration", ""],
            ["fuel_type", "fuelType", ""]
        ]
    },
    {
        key: "performance",
        fields: [
            ["power_hp", "power", "hp"],
            ["torque_nm", "torque", "nm"],
            ["acceleration_0_100", "acceleration", "seconds"],
            ["top_speed_kmh", "topSpeed", "kmh"]
        ]
    },
    {
        key: "transmission",
        fields: [
            ["transmission", "gearbox", ""],
            ["gears", "gears", "gearsUnit"],
            ["drivetrain", "drivetrain", ""]
        ]
    },
    {
        key: "fuel",
        fields: [
            ["fuel_consumption_l_100km", "consumption", "l100"],
            ["fuel_tank_l", "tank", "liters"]
        ]
    },
    {
        key: "dimensions",
        fields: [
            ["length_mm", "length", "mm"],
            ["width_mm", "width", "mm"],
            ["height_mm", "height", "mm"],
            ["wheelbase_mm", "wheelbase", "mm"],
            ["ground_clearance_mm", "groundClearance", "mm"],
            ["boot_capacity_l", "boot", "liters"],
            ["curb_weight_kg", "weight", "kg"]
        ]
    },
    {
        key: "general",
        fields: [
            ["seats", "seats", "seatsUnit"]
        ]
    }
];

/* =========================================
   STATE
========================================= */

let trimData = null;
let yearData = null;
let modelData = null;
let brandData = null;
let marketPriceData = null;

let galleryImages = [];
let currentGalleryView = "exterior";
let currentImageIndex = 0;

// Gallery image loading state
let galleryRequestToken = 0;
let displayedImageUrl = null;
let galleryLoadingOverlay = null;

/* =========================================
   LANGUAGE HELPERS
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

function localizedName(data, englishKey, arabicKey) {
    if (!data) return "";

    return currentLanguage() === "ar"
        ? (data[arabicKey] || data[englishKey] || "")
        : (data[englishKey] || data[arabicKey] || "");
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

/* =========================================
   FORMATTING
========================================= */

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

    } catch {
        return new Intl.NumberFormat(
            currentLanguage() === "ar" ? "ar-EG" : "en-EG",
            { maximumFractionDigits: 0 }
        ).format(number) + " EGP";
    }
}

function formatNumber(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return value;

    return new Intl.NumberFormat(
        currentLanguage() === "ar" ? "ar-EG" : "en-EG",
        { maximumFractionDigits: 2 }
    ).format(number);
}

function formatValue(value, unitKey = "") {
    if (value === null || value === undefined || value === "") {
        return t("unavailable");
    }

    if (typeof value === "boolean") {
        return value ? t("yes") : t("no");
    }

    let formatted = typeof value === "number"
        ? formatNumber(value)
        : String(value);

    if (unitKey === "seconds") {
        return `${formatted} ${currentLanguage() === "ar" ? "ثانية" : "sec"}`;
    }

    if (unitKey) {
        formatted += ` ${t(unitKey)}`;
    }

    return formatted;
}

/* =========================================
   LOAD TRIM
========================================= */

async function loadTrim() {
    const supabase = window.supabaseClient;

    if (!supabase) {
        throw new Error("SUPABASE_UNAVAILABLE");
    }

    if (!trimId) {
        throw new Error("INVALID_TRIM");
    }

    const { data, error } = await supabase
        .from("model_trims")
        .select("*")
        .eq("id", trimId)
        .eq("is_active", true)
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error("TRIM_NOT_FOUND");
    }

    trimData = data;
}

/* =========================================
   LOAD RELATED MODEL INFORMATION
========================================= */

async function loadRelatedInformation() {
    const supabase = window.supabaseClient;

    const { data: year, error: yearError } = await supabase
        .from("model_years")
        .select("*")
        .eq("id", trimData.model_year_id)
        .maybeSingle();

    if (yearError) throw yearError;
    if (!year) throw new Error("RELATED_DATA_NOT_FOUND");

    yearData = year;

    const { data: model, error: modelError } = await supabase
        .from("models")
        .select(`
            id,
            name,
            name_ar,
            make_id,
            representative_photo_url
        `)
        .eq("id", yearData.model_id)
        .maybeSingle();

    if (modelError) throw modelError;
    if (!model) throw new Error("RELATED_DATA_NOT_FOUND");

    modelData = model;

    const { data: brand, error: brandError } = await supabase
        .from("makes")
        .select(`
            id,
            slug,
            name,
            name_ar,
            logo_url
        `)
        .eq("id", modelData.make_id)
        .maybeSingle();

    if (brandError) throw brandError;

    brandData = brand;

    const { data: marketPrice, error: marketError } = await supabase
        .from("car_market_prices")
        .select(`
            average_price,
            min_price,
            max_price,
            sample_count,
            checked_at
        `)
        .eq("trim_id", trimData.id)
        .maybeSingle();

    if (marketError) throw marketError;

    marketPriceData = marketPrice;
}

/* =========================================
   LOAD PHOTOS
   Trim photos first, year photos as fallback
========================================= */

async function loadPhotos() {
    const supabase = window.supabaseClient;

    const { data, error } = await supabase
        .from("model_photos")
        .select(`
            id,
            model_year_id,
            trim_id,
            url,
            view,
            angle,
            position,
            alt_text,
            status
        `)
        .eq("status", "published")
        .or(
            `trim_id.eq.${trimData.id},model_year_id.eq.${yearData.id}`
        )
        .order("position", { ascending: true });

    if (error) throw error;

    const allPhotos = data || [];

    const trimPhotos = allPhotos.filter(
        photo => String(photo.trim_id) === String(trimData.id)
    );

    const yearPhotos = allPhotos.filter(
        photo =>
            String(photo.model_year_id) === String(yearData.id) &&
            !photo.trim_id
    );

    galleryImages = trimPhotos.length
        ? trimPhotos
        : yearPhotos;

    currentGalleryView = "exterior";
    currentImageIndex = 0;

    renderGallery();
}

/* =========================================
   RENDER BASIC INFORMATION
========================================= */

function renderBasicInformation() {
    const brandName = localizedName(brandData, "name", "name_ar");
    const modelName = localizedName(modelData, "name", "name_ar");
    const trimName = localizedName(trimData, "name", "name_ar");

    const title = [brandName, modelName, trimName]
        .filter(Boolean)
        .join(" ");

    document.title = `${title} | Carzawy`;

    document.getElementById("trim-brand-name").textContent =
        brandName;

    document.getElementById("trim-title").textContent =
        trimName || modelName;

    document.getElementById("trim-subtitle").textContent =
        `${modelName} • ${yearData.year}`;

    document.getElementById("trim-breadcrumb-name").textContent =
        trimName || modelName;

    const brandLink = document.getElementById("trim-brand-link");

    brandLink.textContent = brandName;
    brandLink.href = brandData?.slug
        ? `/pages/cars/brand.html?slug=${encodeURIComponent(brandData.slug)}`
        : "/pages/cars/brand.html";

    const modelLink = document.getElementById("trim-model-link");

    modelLink.textContent = modelName;
    modelLink.href =
        `/pages/cars/model.html?model_id=${encodeURIComponent(modelData.id)}`;

    const logoContainer = document.getElementById("trim-brand-logo");

    if (brandData?.logo_url) {
        const logo = document.createElement("img");

        logo.src = brandData.logo_url;
        logo.alt = brandName;
        logo.loading = "eager";

        logo.onerror = () => {
            logoContainer.innerHTML = "<span>CAR</span>";
        };

        logoContainer.replaceChildren(logo);

    } else {
        logoContainer.innerHTML = "<span>CAR</span>";
    }
}

/* =========================================
   RENDER PRICES
========================================= */

function renderPrices() {
    const officialPrice = formatPrice(
        trimData.official_price,
        trimData.currency_code || "EGP"
    );

    const marketAverage = marketPriceData
        ? formatPrice(marketPriceData.average_price, "EGP")
        : null;

    document.getElementById("trim-official-price").textContent =
        officialPrice || t("notAnnounced");

    document.getElementById("trim-market-price").textContent =
        marketAverage || t("unavailable");
}

/* =========================================
   SPECIFICATIONS
========================================= */

function renderSpecifications() {
    const lang = currentLanguage();

    const extraSpecs = trimData.specifications &&
        typeof trimData.specifications === "object"
        ? trimData.specifications
        : {};

    const renderedGroups = specificationGroups.map(group => {
        const rows = group.fields.map(([field, label, unit]) => {
            return `
                <div class="trim-spec-row">
                    <span class="trim-spec-label">${escapeHtml(t(label))}</span>
                    <strong class="trim-spec-value">
                        ${escapeHtml(formatValue(trimData[field], unit))}
                    </strong>
                </div>
            `;
        }).join("");

        return `
            <article class="trim-spec-group">
                <h3 class="trim-spec-group-title">${escapeHtml(t(group.key))}</h3>
                <div class="trim-spec-list">${rows}</div>
            </article>
        `;
    });

    // Additional specifications stored in JSONB
    const extraRows = flattenObject(extraSpecs);

    if (extraRows.length) {
        renderedGroups.push(`
            <article class="trim-spec-group">
                <h3 class="trim-spec-group-title">
                    ${lang === "ar" ? "مواصفات إضافية" : "Additional Specifications"}
                </h3>

                <div class="trim-spec-list">
                    ${extraRows.map(item => `
                        <div class="trim-spec-row">
                            <span class="trim-spec-label">
                                ${escapeHtml(localizedObjectLabel(item.key))}
                            </span>

                            <strong class="trim-spec-value">
                                ${escapeHtml(formatValue(item.value))}
                            </strong>
                        </div>
                    `).join("")}
                </div>
            </article>
        `);
    }

    specificationsContainer.innerHTML = renderedGroups.join("");
}

function flattenObject(object, prefix = "") {
    const result = [];

    if (!object || typeof object !== "object" || Array.isArray(object)) {
        return result;
    }

    Object.entries(object).forEach(([key, value]) => {
        const fullKey = prefix ? `${prefix}.${key}` : key;

        if (
            value &&
            typeof value === "object" &&
            !Array.isArray(value)
        ) {
            result.push(...flattenObject(value, fullKey));

        } else if (Array.isArray(value)) {
            result.push({
                key: fullKey,
                value: value.map(item =>
                    typeof item === "object"
                        ? JSON.stringify(item)
                        : item
                ).join(", ")
            });

        } else {
            result.push({
                key: fullKey,
                value
            });
        }
    });

    return result;
}

function localizedObjectLabel(key) {
    const parts = String(key).split(".");
    const lastPart = parts[parts.length - 1];

    return lastPart
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\b\w/g, char => char.toUpperCase());
}

/* =========================================
   EQUIPMENT
========================================= */

function renderEquipment() {
    const equipment = trimData.equipment;

    if (
        !equipment ||
        typeof equipment !== "object" ||
        !Object.keys(equipment).length
    ) {
        equipmentContainer.innerHTML = `
            <div class="trim-equipment-empty">
                ${escapeHtml(t("noEquipment"))}
            </div>
        `;
        return;
    }

    const groups = normalizeEquipment(equipment);

    if (!groups.length) {
        equipmentContainer.innerHTML = `
            <div class="trim-equipment-empty">
                ${escapeHtml(t("noEquipment"))}
            </div>
        `;
        return;
    }

    equipmentContainer.innerHTML = groups.map(group => `
        <article class="trim-equipment-group">
            <h3>${escapeHtml(localizedObjectLabel(group.name))}</h3>

            <ul class="trim-equipment-list">
                ${group.items.map(item => `
                    <li>${escapeHtml(item)}</li>
                `).join("")}
            </ul>
        </article>
    `).join("");
}

function normalizeEquipment(data) {
    const groups = [];

    if (Array.isArray(data)) {
        const items = data
            .map(item => equipmentItemLabel(item))
            .filter(Boolean);

        if (items.length) {
            groups.push({
                name: "equipment",
                items
            });
        }

        return groups;
    }

    Object.entries(data).forEach(([groupName, value]) => {
        let items = [];

        if (Array.isArray(value)) {
            items = value
                .map(item => equipmentItemLabel(item))
                .filter(Boolean);

        } else if (value && typeof value === "object") {
            items = Object.entries(value)
                .filter(([, enabled]) =>
                    enabled !== false &&
                    enabled !== null &&
                    enabled !== undefined
                )
                .map(([name, enabled]) => {
                    if (enabled === true) {
                        return localizedObjectLabel(name);
                    }

                    return `${localizedObjectLabel(name)}: ${equipmentItemLabel(enabled)}`;
                });

        } else if (value === true) {
            items = [localizedObjectLabel(groupName)];

        } else if (value !== false && value !== null && value !== undefined) {
            items = [equipmentItemLabel(value)];
        }

        if (items.length) {
            groups.push({
                name: groupName,
                items
            });
        }
    });

    return groups;
}

function equipmentItemLabel(item) {
    if (item === null || item === undefined || item === false) {
        return "";
    }

    if (item === true) {
        return currentLanguage() === "ar" ? "متوفر" : "Available";
    }

    if (typeof item === "object") {
        if (item.name_ar || item.name) {
            return localizedName(item, "name", "name_ar");
        }

        return JSON.stringify(item);
    }

    return String(item);
}

/* =========================================
   GALLERY
   Preload before replacing the main image
========================================= */

function getVisibleImages() {
    return galleryImages.filter(photo =>
        String(photo.view || "exterior").toLowerCase() === currentGalleryView
    );
}

/* -----------------------------------------
   CREATE LOADING OVERLAY
----------------------------------------- */

function getGalleryLoadingOverlay() {
    if (galleryLoadingOverlay) {
        return galleryLoadingOverlay;
    }

    const mainImage = document.getElementById("trim-main-image");
    const galleryWrapper = mainImage.parentElement;

    galleryWrapper.classList.add("trim-gallery-image-wrapper");

    galleryLoadingOverlay = document.createElement("div");

    galleryLoadingOverlay.className = "trim-gallery-loading-overlay";
    galleryLoadingOverlay.hidden = true;
    galleryLoadingOverlay.setAttribute("role", "status");
    galleryLoadingOverlay.setAttribute("aria-live", "polite");

    galleryLoadingOverlay.innerHTML = `
        <span class="trim-gallery-loading-spinner"></span>
        <span class="trim-gallery-loading-text"></span>
    `;

    galleryWrapper.appendChild(galleryLoadingOverlay);

    return galleryLoadingOverlay;
}

/* -----------------------------------------
   SHOW / HIDE LOADING
----------------------------------------- */

function setGalleryLoading(isLoading) {
    const overlay = getGalleryLoadingOverlay();

    overlay.hidden = !isLoading;

    if (isLoading) {
        overlay.querySelector(".trim-gallery-loading-text").textContent =
            t("loading");
    }
}

/* -----------------------------------------
   PLACEHOLDER
----------------------------------------- */

function showGalleryPlaceholder() {
    const mainImage = document.getElementById("trim-main-image");
    const placeholder = document.getElementById("trim-gallery-placeholder");

    if (!displayedImageUrl) {
        mainImage.hidden = true;
        placeholder.hidden = false;
    }
}

/* -----------------------------------------
   LOAD IMAGE SAFELY
----------------------------------------- */

function loadGalleryImage(photo, requestToken) {
    const mainImage = document.getElementById("trim-main-image");
    const placeholder = document.getElementById("trim-gallery-placeholder");

    if (!photo?.url) {
        setGalleryLoading(false);
        showGalleryPlaceholder();
        return;
    }

    // Keep the current main image visible during loading.
    setGalleryLoading(true);

    // If this image is already displayed, no reload is needed.
    if (displayedImageUrl === photo.url) {
        mainImage.alt = photo.alt_text ||
            `${modelData.name} ${currentGalleryView}`;

        mainImage.hidden = false;
        placeholder.hidden = true;

        setGalleryLoading(false);
        return;
    }

    // Load the requested image separately first.
    const preloader = new Image();

    preloader.onload = () => {
        // Ignore this result if the user selected another image.
        if (requestToken !== galleryRequestToken) {
            return;
        }

        // Prepare handlers before changing the visible image.
        mainImage.onload = () => {
            if (requestToken !== galleryRequestToken) {
                return;
            }

            displayedImageUrl = photo.url;

            mainImage.alt = photo.alt_text ||
                `${modelData.name} ${currentGalleryView}`;

            mainImage.hidden = false;
            placeholder.hidden = true;

            setGalleryLoading(false);
        };

        mainImage.onerror = () => {
            if (requestToken !== galleryRequestToken) {
                return;
            }

            // Keep the previously displayed image if replacement fails.
            setGalleryLoading(false);

            if (!displayedImageUrl) {
                showGalleryPlaceholder();
            }
        };

        // Only replace the main image after successful preloading.
        mainImage.src = photo.url;
    };

    preloader.onerror = () => {
        if (requestToken !== galleryRequestToken) {
            return;
        }

        // Keep the old main image unchanged.
        setGalleryLoading(false);

        if (!displayedImageUrl) {
            showGalleryPlaceholder();
        }

        console.warn(
            "Carzawy Gallery: Image failed to load",
            photo.url
        );
    };

    preloader.src = photo.url;
}

/* -----------------------------------------
   RENDER GALLERY
----------------------------------------- */

function renderGallery() {
    const images = getVisibleImages();

    const mainImage = document.getElementById("trim-main-image");
    const placeholder = document.getElementById("trim-gallery-placeholder");

    const previousButton = document.getElementById("trim-gallery-prev");
    const nextButton = document.getElementById("trim-gallery-next");
    const counter = document.getElementById("trim-gallery-counter");

    if (!images.length) {
        // Cancel any pending image request.
        galleryRequestToken++;

        setGalleryLoading(false);

        mainImage.hidden = true;
        placeholder.hidden = false;

        previousButton.hidden = true;
        nextButton.hidden = true;
        counter.hidden = true;

        thumbnailsContainer.innerHTML = "";

        return;
    }

    if (currentImageIndex >= images.length) {
        currentImageIndex = 0;
    }

    const photo = images[currentImageIndex];

    // Every new selection gets a unique request token.
    const requestToken = ++galleryRequestToken;

    previousButton.hidden = images.length < 2;
    nextButton.hidden = images.length < 2;
    counter.hidden = images.length < 2;

    counter.textContent = `${currentImageIndex + 1} / ${images.length}`;

    // Update thumbnail selection immediately.
    thumbnailsContainer.innerHTML = images.map((image, index) => `
        <button
            type="button"
            class="trim-gallery-thumb ${index === currentImageIndex ? "active" : ""}"
            data-image-index="${index}"
            aria-label="${escapeHtml(t("image"))} ${index + 1}"
        >
            <img
                src="${escapeHtml(image.url)}"
                alt="${escapeHtml(image.alt_text || "")}"
                loading="lazy"
            >
        </button>
    `).join("");

    thumbnailsContainer.querySelectorAll("[data-image-index]").forEach(button => {
        button.addEventListener("click", () => {
            currentImageIndex = Number(button.dataset.imageIndex);
            renderGallery();
        });
    });

    // Start loading without changing the currently displayed image.
    loadGalleryImage(photo, requestToken);
}

/* -----------------------------------------
   IMAGE NAVIGATION
----------------------------------------- */

function changeGalleryImage(direction) {
    const images = getVisibleImages();

    if (!images.length) return;

    currentImageIndex =
        (currentImageIndex + direction + images.length) % images.length;

    renderGallery();
}

/* -----------------------------------------
   GALLERY CONTROLS
----------------------------------------- */

function initializeGalleryControls() {
    document.getElementById("trim-gallery-prev")
        .addEventListener("click", () => changeGalleryImage(-1));

    document.getElementById("trim-gallery-next")
        .addEventListener("click", () => changeGalleryImage(1));

    document.querySelectorAll("[data-gallery-view]").forEach(button => {
        button.addEventListener("click", () => {
            currentGalleryView = button.dataset.galleryView;
            currentImageIndex = 0;

            document.querySelectorAll("[data-gallery-view]").forEach(tab => {
                tab.classList.toggle(
                    "active",
                    tab.dataset.galleryView === currentGalleryView
                );
            });

            renderGallery();
        });
    });
}

/* =========================================
   UPDATED INFORMATION
========================================= */

function renderUpdatedInformation() {
    const element = document.getElementById("trim-updated");

    if (!trimData.updated_at) {
        element.textContent = "";
        return;
    }

    const date = new Date(trimData.updated_at);

    if (Number.isNaN(date.getTime())) {
        element.textContent = "";
        return;
    }

    const formattedDate = new Intl.DateTimeFormat(
        currentLanguage() === "ar" ? "ar-EG" : "en-EG",
        {
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    ).format(date);

    element.textContent = `${t("updated")}: ${formattedDate}`;
}

/* =========================================
   LANGUAGE
========================================= */

function applyTrimLanguage() {
    const lang = currentLanguage();

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-trim]").forEach(element => {
        const key = element.dataset.trim;

        if (translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });

    if (!trimData || !yearData || !modelData) return;

    renderBasicInformation();
    renderPrices();
    renderSpecifications();
    renderEquipment();
    renderGallery();
    renderUpdatedInformation();
}

/* =========================================
   ERROR HANDLING
========================================= */

function showError(title, description) {
    content.hidden = true;
    errorBox.hidden = false;

    document.getElementById("trim-error-title").textContent = title;
    document.getElementById("trim-error-message").textContent = description;

    console.error("Carzawy Trim:", title, description);
}

/* =========================================
   INITIALIZE
========================================= */

async function initializeTrimPage() {
    initializeTheme();
    initializeLanguage();
    renderHeader();

    initializeGalleryControls();

    if (!trimId) {
        showError(t("errorTitle"), t("invalidTrim"));
        return;
    }

    try {
        await loadTrim();
        await loadRelatedInformation();
        await loadPhotos();

        renderBasicInformation();
        renderPrices();
        renderSpecifications();
        renderEquipment();
        renderUpdatedInformation();

        content.hidden = false;

        applyTrimLanguage();

        console.log("Carzawy Trim:", {
            trim: trimData,
            year: yearData,
            model: modelData,
            brand: brandData,
            marketPrice: marketPriceData,
            photos: galleryImages
        });

    } catch (error) {
        console.error("Carzawy: Trim loading error:", error);

        let title = t("errorTitle");
        let description = t("errorText");

        if (error.message === "INVALID_TRIM") {
            description = t("invalidTrim");
        } else if (error.message === "TRIM_NOT_FOUND") {
            title = t("notFound");
            description = t("notFound");
        }

        showError(title, description);
    }
}

/* =========================================
   LANGUAGE CHANGE
========================================= */

window.addEventListener("languageChanged", applyTrimLanguage);

/* =========================================
   START
========================================= */

initializeTrimPage();