
/* =========================================
   CARZAWY - MODEL PAGE MODULE
   Database-driven model years, trims and prices
========================================= */

import { renderHeader } from "../../components/header.js";

import {
    initializeLanguage,
    getLanguage
} from "../../core/language.js";

import { initializeTheme } from "../../core/theme.js";


/* =========================================
   ELEMENTS
========================================= */

const modelYearsList = document.getElementById("model-years-list");
const modelTrimsBody = document.getElementById("model-trims-body");

const params = new URLSearchParams(window.location.search);
const modelId = params.get("model_id");


/* =========================================
   TRANSLATIONS
========================================= */

const translations = {
    en: {
        home: "Home",
        brand: "BRAND",
        modelOverview: "MODEL OVERVIEW",
        modelDescription: "Explore available years, trims and prices.",
        availableYears: "AVAILABLE YEARS",
        selectYear: "Select Year",
        loading: "Loading...",
        carModel: "CAR MODEL",
        imageUnavailable: "Image unavailable",
        availableTrims: "AVAILABLE TRIMS",
        modelConfigurations: "Model Configurations",
        trimName: "Trim Name",
        officialPrice: "Official Price",
        marketAverage: "Egyptian Market Average",
        selectYearFirst: "Select a year to view available trims.",
        priceDisclaimer: "Prices are displayed according to the latest available database records. Market averages may vary depending on vehicle condition and specifications.",
        somethingWentWrong: "Something went wrong",
        backHome: "Back to Home",
        unavailable: "Not available",
        notAnnounced: "Not announced",
        noTrims: "No trims available for this year.",
        noYears: "No available years for this model.",
        invalidModel: "No model was selected.",
        modelNotFound: "This model does not exist or is currently unavailable.",
        errorTitle: "Unable to load model",
        errorText: "Something went wrong while loading the data. Please try again.",
        models: "Models"
    },

    ar: {
        home: "الرئيسية",
        brand: "الماركة",
        modelOverview: "نظرة عامة على الموديل",
        modelDescription: "اكتشف السنوات والفئات والأسعار المتاحة.",
        availableYears: "السنوات المتاحة",
        selectYear: "اختر السنة",
        loading: "جاري التحميل...",
        carModel: "موديل السيارة",
        imageUnavailable: "الصورة غير متاحة",
        availableTrims: "الفئات المتاحة",
        modelConfigurations: "فئات الموديل",
        trimName: "اسم الفئة",
        officialPrice: "السعر الرسمي",
        marketAverage: "متوسط سعر السوق المصري",
        selectYearFirst: "اختر سنة لعرض الفئات المتاحة.",
        priceDisclaimer: "الأسعار معروضة وفقًا لأحدث البيانات المتاحة في قاعدة البيانات. وقد تختلف متوسطات السوق حسب حالة السيارة ومواصفاتها.",
        somethingWentWrong: "حدث خطأ",
        backHome: "العودة للرئيسية",
        unavailable: "غير متاح",
        notAnnounced: "غير معلن",
        noTrims: "لا توجد فئات متاحة لهذه السنة.",
        noYears: "لا توجد سنوات متاحة لهذا الموديل.",
        invalidModel: "لم يتم تحديد الموديل.",
        modelNotFound: "هذا الموديل غير موجود أو غير متاح حاليًا.",
        errorTitle: "تعذر تحميل بيانات الموديل",
        errorText: "حدث خطأ أثناء تحميل البيانات. حاول مرة أخرى.",
        models: "الموديلات"
    }
};


/* =========================================
   STATE
========================================= */

let modelData = null;
let modelYears = [];
let selectedYearId = null;

let marketPricesByTrim = new Map();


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


function formatPrice(value, currency = "EGP") {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return null;
    }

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


/* =========================================
   LANGUAGE
========================================= */

function applyModelLanguage() {
    const lang = currentLanguage();
    const tData = translations[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-model]").forEach(element => {
        const key = element.dataset.model;

        if (tData[key]) {
            element.textContent = tData[key];
        }
    });

    if (modelData) {
        renderModelInformation();
    }

    renderYears();

    if (selectedYearId) {
        renderTrims(selectedYearId);
    }
}


/* =========================================
   ERROR HANDLING
========================================= */

function showError(title, description) {
    const errorBox = document.getElementById("model-error");
    const errorMessage = document.getElementById("model-error-message");
    const trimsSection = document.getElementById("model-trims-section");

    errorBox.hidden = false;

    errorBox.querySelector("h2").textContent = title;
    errorMessage.textContent = description;

    trimsSection.hidden = true;

    modelYearsList.innerHTML = "";

    console.error("Carzawy Model:", title, description);
}


/* =========================================
   LOAD MODEL
========================================= */

async function loadModel() {
    const supabase = window.supabaseClient;

    if (!supabase) {
        throw new Error("Supabase client is not available.");
    }

    if (!modelId) {
        throw new Error("INVALID_MODEL");
    }

    const { data, error } = await supabase
        .from("models")
        .select(`
            id,
            name,
            name_ar,
            make_id,
            representative_photo_url,
            makes (
                id,
                slug,
                name,
                name_ar,
                logo_url
            )
        `)
        .eq("id", modelId)
        .eq("hidden", false)
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!data) {
        throw new Error("MODEL_NOT_FOUND");
    }

    modelData = data;
}


/* =========================================
   RENDER MODEL INFORMATION
========================================= */

function renderModelInformation() {
    const lang = currentLanguage();

    const modelName = lang === "ar"
        ? (modelData.name_ar || modelData.name)
        : modelData.name;

    const brand = modelData.makes;

    const brandName = brand
        ? (
            lang === "ar"
                ? (brand.name_ar || brand.name)
                : brand.name
        )
        : "--";

    document.getElementById("model-name").textContent =
        modelName || "--";

    document.getElementById("model-breadcrumb-name").textContent =
        modelName || "--";

    document.getElementById("model-brand-name").textContent =
        brandName;

    document.title = `${modelName} | Carzawy`;

    const logoContainer = document.getElementById("model-brand-logo");

    if (brand?.logo_url) {
        const logo = document.createElement("img");

        logo.src = brand.logo_url;
        logo.alt = brandName;
        logo.loading = "eager";

        logo.onerror = () => {
            logoContainer.innerHTML = "<span>CAR</span>";
        };

        logoContainer.replaceChildren(logo);

    } else {
        logoContainer.innerHTML = "<span>CAR</span>";
    }

    const breadcrumb = document.getElementById(
        "model-brand-breadcrumb"
    );

    breadcrumb.textContent = brandName;

    breadcrumb.href = brand?.slug
        ? `/pages/cars/brand.html?slug=${encodeURIComponent(brand.slug)}`
        : "/pages/cars/brand.html";

    renderModelImage();
}


/* =========================================
   MODEL IMAGE
========================================= */

function renderModelImage() {
    const image = document.getElementById("model-main-image");

    const placeholder = document.getElementById(
        "model-image-placeholder"
    );

    const imageUrl = modelData.representative_photo_url;

    if (!imageUrl) {
        image.hidden = true;
        placeholder.hidden = false;
        return;
    }

    image.onload = () => {
        image.hidden = false;
        placeholder.hidden = true;
    };

    image.onerror = () => {
        image.hidden = true;
        placeholder.hidden = false;
    };

    image.src = imageUrl;
}


/* =========================================
   EMPTY YEARS STATE
========================================= */

function renderEmptyYears(message) {
    modelYearsList.innerHTML = `
        <div class="model-loading">
            ${escapeHtml(message)}
        </div>
    `;

    modelTrimsBody.innerHTML = `
        <tr>
            <td colspan="3" class="table-empty">
                ${escapeHtml(message)}
            </td>
        </tr>
    `;

    document.getElementById("selected-year-label").textContent = "";
    document.getElementById("trims-count").textContent = "0";
}


/* =========================================
   LOAD MODEL YEARS
========================================= */

async function loadModelYears() {
    const supabase = window.supabaseClient;

    // 1. Load active years for this model
    const { data: years, error: yearsError } = await supabase
        .from("model_years")
        .select(`
            id,
            year,
            generation,
            facelift,
            is_active
        `)
        .eq("model_id", modelId)
        .eq("is_active", true)
        .order("year", { ascending: false });

    if (yearsError) {
        throw yearsError;
    }

    const availableYears = years || [];

    if (!availableYears.length) {
        modelYears = [];
        selectedYearId = null;

        renderEmptyYears(t("noYears"));
        return;
    }


    // 2. Load active trims belonging to these years
    const yearIds = availableYears.map(year => year.id);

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

    const availableTrims = trims || [];

    // 3. Load market prices using trim IDs
    marketPricesByTrim = new Map();

    const trimIds = availableTrims.map(trim => trim.id);

    if (trimIds.length > 0) {
        const { data: prices, error: pricesError } = await supabase
            .from("car_market_prices")
            .select(`
                trim_id,
                average_price
            `)
            .in("trim_id", trimIds);

        if (pricesError) {
            throw pricesError;
        }

        (prices || []).forEach(price => {
            marketPricesByTrim.set(
                String(price.trim_id),
                price
            );
        });
    }


    // 4. Attach trims to their corresponding years
    modelYears = availableYears
        .map(year => ({
            ...year,

            model_trims: availableTrims.filter(
                trim => String(trim.model_year_id) === String(year.id)
            )
        }))
        .filter(year => year.model_trims.length > 0);


    // 5. Handle models without active trims
    if (!modelYears.length) {
        selectedYearId = null;

        renderEmptyYears(t("noYears"));
        return;
    }


    // 6. Select the latest available year
    selectedYearId = modelYears[0].id;

    renderYears();
    renderTrims(selectedYearId);


    // Debugging information
    console.log("Carzawy Model - Years:", modelYears);

    console.log(
        "Carzawy Model - Trims:",
        availableTrims
    );

    console.log(
        "Carzawy Model - Market Prices:",
        Array.from(marketPricesByTrim.entries())
    );
}


/* =========================================
   RENDER YEARS
========================================= */

function renderYears() {
    if (!modelYears.length) {
        return;
    }

    modelYearsList.innerHTML = modelYears.map(year => `
        <button
            type="button"
            class="model-year-button ${
                String(year.id) === String(selectedYearId) ? "active" : ""
            }"
            data-year-id="${escapeHtml(year.id)}"
        >
            <span>${escapeHtml(year.year)}</span>

            <span>${year.model_trims.length}</span>
        </button>
    `).join("");


    modelYearsList.querySelectorAll("[data-year-id]").forEach(button => {

        button.addEventListener("click", () => {
            selectedYearId = button.dataset.yearId;

            renderYears();
            renderTrims(selectedYearId);
        });

    });
}



/* =========================================
   RENDER TRIMS AND PRICES
   Click any trim to open its details page
========================================= */

function renderTrims(yearId) {
    const year = modelYears.find(
        item => String(item.id) === String(yearId)
    );

    if (!year) return;

    document.getElementById("selected-year-label").textContent =
        year.year;

    document.getElementById("trims-count").textContent =
        year.model_trims.length;

    modelTrimsBody.innerHTML = year.model_trims.map(trim => {
        const trimName = currentLanguage() === "ar"
            ? (trim.name_ar || trim.name)
            : trim.name;

        const officialPrice = formatPrice(
            trim.official_price,
            trim.currency_code || "EGP"
        );

        const marketPrice = marketPricesByTrim.get(
            String(trim.id)
        );

        const marketAverage = marketPrice
            ? formatPrice(marketPrice.average_price, "EGP")
            : null;

        return `
            <tr
                class="trim-clickable-row"
                data-trim-id="${escapeHtml(trim.id)}"
                tabindex="0"
                role="link"
                aria-label="${escapeHtml(trimName || "Trim")} - View details"
            >
                <td class="trim-name">
                    <span class="trim-name-link">
                        ${escapeHtml(trimName || "--")}
                    </span>
                    <span class="trim-details-hint">
                        ${currentLanguage() === "ar"
                            ? "عرض التفاصيل"
                            : "View details"}
                    </span>
                </td>

                <td>
                    ${
                        officialPrice
                            ? `<span class="price-value">${escapeHtml(officialPrice)}</span>`
                            : `<span class="price-unavailable">${escapeHtml(t("notAnnounced"))}</span>`
                    }
                </td>

                <td>
                    ${
                        marketAverage
                            ? `<span class="price-value">${escapeHtml(marketAverage)}</span>`
                            : `<span class="price-unavailable">${escapeHtml(t("unavailable"))}</span>`
                    }
                </td>
            </tr>
        `;
    }).join("");

    modelTrimsBody.querySelectorAll("[data-trim-id]").forEach(row => {
        const openTrim = () => {
            const trimId = row.dataset.trimId;

            if (!trimId) return;

            window.location.href =
                `/pages/cars/trim.html?trim_id=${encodeURIComponent(trimId)}`;
        };

        row.addEventListener("click", openTrim);

        row.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openTrim();
            }
        });
    });
}


/* =========================================
   INITIALIZE
========================================= */

async function initializeModelPage() {

    initializeTheme();
    initializeLanguage();
    renderHeader();

    applyModelLanguage();


    if (!modelId) {
        showError(
            t("errorTitle"),
            t("invalidModel")
        );

        return;
    }


    try {

        // Load model and brand information
        await loadModel();

        renderModelInformation();


        // Load years, trims and prices
        await loadModelYears();


    } catch (error) {

        console.error(
            "Carzawy: Model loading error:",
            error
        );

        let title = t("errorTitle");
        let description = t("errorText");


        if (error.message === "INVALID_MODEL") {

            description = t("invalidModel");

        } else if (error.message === "MODEL_NOT_FOUND") {

            title = t("modelNotFound");
            description = t("modelNotFound");

        } else if (error.message === "Supabase client is not available.") {

            description = t("errorText");

        }


        showError(title, description);
    }
}


/* =========================================
   LANGUAGE CHANGE
========================================= */

window.addEventListener("languageChanged", () => {
    applyModelLanguage();
});


/* =========================================
   START
========================================= */

initializeModelPage();