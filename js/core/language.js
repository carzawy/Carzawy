
import { translations } from "./translations.js";

export function getLanguage() {
    return localStorage.getItem("carzawy-language") || "en";
}

export function setLanguage(language) {
    if (!["en", "ar"].includes(language)) return;

    localStorage.setItem("carzawy-language", language);

    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    applyTranslations();
    window.dispatchEvent(new CustomEvent("languageChanged", {
        detail: { language }
    }));
}

export function applyTranslations() {
    const language = getLanguage();
    const dictionary = translations[language];

    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;

        if (dictionary[key]) {
            element.textContent = dictionary[key];
        }
    });
}

export function initializeLanguage() {
    setLanguage(getLanguage());
}