
/* =========================================
   CARZAWY - BRAND PAGE MODULE
========================================= */

import { renderHeader } from "../../components/header.js";
import {
    initializeLanguage,
    getLanguage
} from "../../core/language.js";
import { initializeTheme } from "../../core/theme.js";

const brandGrid = document.getElementById("brand-models-grid");

const translations = {
    en: {
        home: "Home",
        brands: "Car Brands",
        eyebrow: "EXPLORE THE BRAND",
        description: "Explore available models and discover your next car.",
        collection: "THE COLLECTION",
        models: "Available Models",
        loading: "Loading models...",
        loadingBrand: "Loading brand...",
        modelsCount: count => `${count} ${count === 1 ? "model" : "models"} available`,
        noModelsTitle: "No models available",
        noModelsText: "There are currently no models listed for this brand.",
        notFoundTitle: "Brand not found",
        notFoundText: "This brand does not exist or is currently unavailable.",
        errorTitle: "Unable to load brand",
        errorText: "Something went wrong while loading the data. Please try again.",
        backHome: "Back to homepage",
        missingBrand: "No brand was selected."
    },
    ar: {
        home: "الرئيسية",
        brands: "ماركات السيارات",
        eyebrow: "اكتشف الماركة",
        description: "اكتشف الموديلات المتاحة وتعرّف على سيارات هذه الماركة.",
        collection: "مجموعة السيارات",
        models: "الموديلات المتاحة",
        loading: "جاري تحميل الموديلات...",
        loadingBrand: "جاري تحميل الماركة...",
        modelsCount: count => `${count} موديل متاح`,
        noModelsTitle: "لا توجد موديلات متاحة",
        noModelsText: "لا توجد موديلات مسجلة لهذه الماركة حاليًا.",
        notFoundTitle: "الماركة غير موجودة",
        notFoundText: "هذه الماركة غير موجودة أو غير متاحة حاليًا.",
        errorTitle: "تعذر تحميل بيانات الماركة",
        errorText: "حدث خطأ أثناء تحميل البيانات. حاول مرة أخرى.",
        backHome: "العودة للرئيسية",
        missingBrand: "لم يتم تحديد الماركة."
    }
};

function currentLanguage() {
    const language = typeof getLanguage === "function"
        ? getLanguage()
        : document.documentElement.lang;

    return String(language || "en").toLowerCase().startsWith("ar")
        ? "ar"
        : "en";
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

function showMessage(title, description, showHome = true) {
    const t = translations[currentLanguage()];

    brandGrid.innerHTML = `
        <div class="brand-message">
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(description)}</p>
            ${showHome ? `<a href="/">${escapeHtml(t.backHome)}</a>` : ""}
        </div>
    `;
}

function applyBrandLanguage() {
    const lang = currentLanguage();
    const t = translations[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelector("[data-brand-home]").textContent = t.home;
    document.querySelector("[data-brand-breadcrumb]").textContent = t.brands;
    document.querySelector("[data-brand-eyebrow]").textContent = t.eyebrow;
    document.querySelector("[data-brand-description]").textContent = t.description;
    document.querySelector("[data-models-eyebrow]").textContent = t.collection;
    document.querySelector("[data-models-title]").textContent = t.models;

    document.getElementById("brand-footer-year").textContent =
        new Date().getFullYear();
}

function carIcon() {
    return `
        <svg viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.7"
             stroke-linecap="round" stroke-linejoin="round"
             aria-hidden="true">
            <path d="M5 17h14l1-5-2-5H6l-2 5 1 5Z"/>
            <path d="M4 12h16M7 17v2m10-2v2"/>
            <circle cx="7.5" cy="15" r="1"/>
            <circle cx="16.5" cy="15" r="1"/>
            <path d="m7 7 1.5 5m8.5-5-1.5 5"/>
        </svg>
    `;
}


function renderModels(models) {
    const lang = currentLanguage();

    if (!models || models.length === 0) {
        showMessage(
            translations[lang].noModelsTitle,
            translations[lang].noModelsText,
            false
        );        return;
    }

    const brandLogo = document.querySelector(
        "#brand-heading-logo img"
    );

    const brandLogoUrl = brandLogo?.src || "";

    brandGrid.innerHTML = models.map(model => {
        const modelName = lang === "ar"
            ? (model.name_ar || model.name)
            : model.name;

        return `
            <a class="brand-model-card"
               href="/pages/cars/model.html?model_id=${encodeURIComponent(model.id)}">

                <div class="brand-model-icon brand-model-logo">
                    ${
                        brandLogoUrl
                            ? `<img src="${escapeHtml(brandLogoUrl)}"
                                   alt="${escapeHtml(modelName)}"
                                   loading="lazy">`
                            : `<span>${escapeHtml(model.name)}</span>`
                    }
                </div>

                <div class="brand-model-info">
                    <h3>${escapeHtml(modelName)}</h3>
                    <span class="brand-model-arrow" aria-hidden="true">→</span>
                </div>

            </a>
        `;
    }).join("");

    document.getElementById("brand-models-count").textContent =
        translations[lang].modelsCount(models.length);
}


async function loadBrandPage() {
    if (!window.supabaseClient) {
        showMessage(
            translations[currentLanguage()].errorTitle,
            "Supabase client is not available."
        );
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const brandSlug = params.get("brand");

    if (!brandSlug) {
        showMessage(
            translations[currentLanguage()].notFoundTitle,
            translations[currentLanguage()].missingBrand
        );
        return;
    }

    const t = translations[currentLanguage()];

    brandGrid.innerHTML = `
        <div class="brand-loading">
            <span class="brand-loader"></span>
            <p>${t.loading}</p>
        </div>
    `;

    /* Load brand */

    const { data: brand, error: brandError } = await window.supabaseClient
        .from("makes")
        .select("id, slug, name, name_ar, logo_url")
        .eq("slug", brandSlug)
        .eq("is_active", true)
        .maybeSingle();

    if (brandError) {
        console.error("Carzawy: Brand loading error:", brandError);
        showMessage(t.errorTitle, t.errorText);
        return;
    }

    if (!brand) {
        showMessage(t.notFoundTitle, t.notFoundText);
        return;
    }

    /* Display brand information */

    const lang = currentLanguage();
    const brandName = lang === "ar"
        ? (brand.name_ar || brand.name)
        : brand.name;

    document.getElementById("brand-name").textContent = brandName;

    document.title = `${brandName} | Carzawy`;

    const logoContainer = document.getElementById("brand-heading-logo");

    if (brand.logo_url) {
        const logo = document.createElement("img");
        logo.src = brand.logo_url;
        logo.alt = brandName;
        logo.loading = "eager";

        logo.onerror = () => {
            logoContainer.innerHTML = `<span>${escapeHtml(brand.name)}</span>`;
        };

        logoContainer.replaceChildren(logo);
    } else {
        logoContainer.innerHTML = `<span>${escapeHtml(brand.name)}</span>`;
    }

    document.querySelector("[data-brand-breadcrumb]").textContent = brandName;

    /* Load models belonging to this brand */

    const { data: models, error: modelsError } = await window.supabaseClient
        .from("models")
        .select("id, name, name_ar, sort_name")
        .eq("make_id", brand.id)
        .eq("hidden", false)
        .order("sort_name", { ascending: true });

    if (modelsError) {
        console.error("Carzawy: Models loading error:", modelsError);
        showMessage(t.errorTitle, t.errorText);
        return;
    }

    renderModels(models);
}

/* Initialize page */

initializeTheme();
initializeLanguage();
renderHeader();
applyBrandLanguage();

loadBrandPage();

window.addEventListener("languageChanged", () => {
    applyBrandLanguage();
    loadBrandPage();
});