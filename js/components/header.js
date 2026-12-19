
import {
    getLanguage,
    setLanguage,
    applyTranslations
} from "../core/language.js";

import {
    getTheme,
    toggleTheme
} from "../core/theme.js";

export function renderHeader() {
    const container = document.querySelector("#site-header");

    if (!container) return;

    container.innerHTML = `
        <header class="main-header">
            <div class="header-container">

                <a href="/" class="header-logo">
                    <img
                        src="/assets/images/branding/carzawy-logo.png"
                        data-light-logo="/assets/images/branding/carzawy-logo.png"
                        data-dark-logo="/assets/images/branding/carzawy-logo-darkmode.png"
                        class="site-logo"
                        alt="Carzawy"
                    >
                </a>

                <nav class="desktop-navigation">
                    <a href="/" data-i18n="home"></a>
                    <a href="/pages/cars/new-cars.html" data-i18n="newCars"></a>
                    <a href="/pages/marketplace/used-cars.html" data-i18n="usedCars"></a>
                    <a href="/pages/spare-parts/request-part.html" data-i18n="spareParts"></a>
                    <a href="/pages/services/service-centers.html" data-i18n="services"></a>
                    <a href="/pages/news/news.html" data-i18n="news"></a>
                </nav>

                <div class="header-actions">

                    <button
                        class="header-icon-btn language-toggle"
                        id="language-toggle"
                        type="button"
                        aria-label="Change language"
                    >
                        EN
                    </button>

                    <button
                        class="header-icon-btn theme-toggle"
                        id="theme-toggle"
                        type="button"
                        aria-label="Change theme"
                    >
                        <span id="theme-icon">☾</span>
                    </button>

                    <div class="header-auth">
                        <a
                            href="/pages/auth/login.html"
                            class="login-btn"
                            data-i18n="signIn"
                        ></a>

                        <a
                            href="/pages/auth/register.html"
                            class="register-btn"
                            data-i18n="createAccount"
                        ></a>
                    </div>

                    <button
                        class="mobile-menu-toggle"
                        id="mobile-menu-toggle"
                        type="button"
                        aria-label="Open menu"
                        aria-expanded="false"
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>

                </div>
            </div>

            <nav class="mobile-navigation" id="mobile-navigation">
                <a href="/" data-i18n="home"></a>
                <a href="/pages/cars/new-cars.html" data-i18n="newCars"></a>
                <a href="/pages/marketplace/used-cars.html" data-i18n="usedCars"></a>
                <a href="/pages/spare-parts/request-part.html" data-i18n="spareParts"></a>
                <a href="/pages/services/service-centers.html" data-i18n="services"></a>
                <a href="/pages/news/news.html" data-i18n="news"></a>

                <div class="mobile-auth">
                    <a href="/pages/auth/login.html" data-i18n="signIn"></a>
                    <a href="/pages/auth/register.html" data-i18n="createAccount"></a>
                </div>
            </nav>
        </header>
    `;

    applyTranslations();
    updateHeaderControls();

    document.getElementById("language-toggle")
        .addEventListener("click", () => {
            setLanguage(getLanguage() === "en" ? "ar" : "en");
            updateHeaderControls();
        });

    document.getElementById("theme-toggle")
        .addEventListener("click", () => {
            toggleTheme();
            updateHeaderControls();
        });

    document.getElementById("mobile-menu-toggle")
        .addEventListener("click", () => {
            const menu = document.getElementById("mobile-navigation");
            const button = document.getElementById("mobile-menu-toggle");

            const isOpen = menu.classList.toggle("active");

            button.classList.toggle("active", isOpen);
            button.setAttribute("aria-expanded", String(isOpen));
        });

    document.getElementById("mobile-navigation")
        .querySelectorAll("a")
        .forEach(link => {
            link.addEventListener("click", () => {
                document.getElementById("mobile-navigation")
                    .classList.remove("active");

                const button = document.getElementById("mobile-menu-toggle");

                button.classList.remove("active");
                button.setAttribute("aria-expanded", "false");
            });
        });

    // Smart Fixed Header Scroll Behavior
    const header = container.querySelector(".main-header");

    // Reserve the header's original space in the page
    const updateHeaderHeight = () => {
        container.style.height = `${header.offsetHeight}px`;
    };

    updateHeaderHeight();

    window.addEventListener("resize", updateHeaderHeight);

    let lastScrollY = window.scrollY;

    window.addEventListener("scroll", () => {
        const currentScrollY = window.scrollY;

        const menu = document.getElementById("mobile-navigation");
        const isMenuOpen = menu?.classList.contains("active");

        // Always show header at the top or while mobile menu is open
        if (currentScrollY <= 5 || isMenuOpen) {
            header.classList.remove("header-hidden");
        }
        // Hide immediately when scrolling down
        else if (currentScrollY > lastScrollY) {
            header.classList.add("header-hidden");
        }
        // Show immediately when scrolling up, even slightly
        else if (currentScrollY < lastScrollY) {
            header.classList.remove("header-hidden");
        }

        lastScrollY = currentScrollY;

    }, { passive: true });
}

function updateHeaderControls() {
    const language = getLanguage();
    const theme = getTheme();

    const languageButton = document.getElementById("language-toggle");
    const themeIcon = document.getElementById("theme-icon");

    if (languageButton) {
        languageButton.textContent = language === "en" ? "AR" : "EN";
    }

    if (themeIcon) {
        themeIcon.textContent = theme === "light" ? "☾" : "☀";
    }
}