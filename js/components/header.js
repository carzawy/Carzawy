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
                        class="language-switch"
                        id="language-toggle"
                        type="button"
                        aria-label="Change language"
                    >
                        <span class="language-switch-track">

                            <span class="language-switch-thumb">

                                <img
                                    src="/assets/images/flags/uk.png"
                                    class="thumb-flag thumb-flag-en"
                                    alt="English"
                                >

                                <img
                                    src="/assets/images/flags/egypt.png"
                                    class="thumb-flag thumb-flag-ar"
                                    alt="Arabic"
                                >

                            </span>

                            <span class="language-switch-label label-ar">EN</span>
                            <span class="language-switch-label label-en">AR</span>

                        </span>
                    </button>

                    <!-- Premium Theme Switch -->
                    <button
                        class="theme-toggle"
                        id="theme-toggle"
                        type="button"
                        aria-label="Change theme"
                        title="Toggle theme"
                    >
                        <span class="theme-toggle-thumb">

                            <svg class="theme-sun-icon" viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="12" r="4"></circle>
                                <path d="M12 2v2"></path>
                                <path d="M12 20v2"></path>
                                <path d="m4.93 4.93 1.42 1.42"></path>
                                <path d="m17.65 17.65 1.42 1.42"></path>
                                <path d="M2 12h2"></path>
                                <path d="M20 12h2"></path>
                                <path d="m6.35 17.65-1.42 1.42"></path>
                                <path d="m19.07 4.93-1.42 1.42"></path>
                            </svg>

                            <svg class="theme-moon-icon" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"></path>
                            </svg>

                        </span>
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

                        <a
                            href="/pages/account/my-account.html"
                            class="account-btn"
                            id="desktop-account-btn"
                            hidden
                        >
                            <span class="account-avatar">
                                <img alt="Account">
                                <span class="account-avatar-fallback">👤</span>
                            </span>
                            <span class="account-label">My Account</span>
                        </a>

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

                    <a
                        href="/pages/account/my-account.html"
                        class="account-btn"
                        id="mobile-account-btn"
                        hidden
                    >
                        <span class="account-avatar">
                            <img alt="Account">
                            <span class="account-avatar-fallback">👤</span>
                        </span>
                        <span class="account-label">My Account</span>
                    </a>

                </div>
            </nav>
        </header>
    `;

    applyTranslations();
    updateHeaderControls();

    // Check current authentication state
    updateAuthUI();

    // Listen for login and logout changes
    if (window.supabaseClient) {
        window.supabaseClient.auth.onAuthStateChange(() => {
            updateAuthUI();
        });
    }

    document.getElementById("language-toggle")
        .addEventListener("click", () => {
            setLanguage(getLanguage() === "en" ? "ar" : "en");
            updateHeaderControls();
            updateAccountLabels();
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

        if (currentScrollY <= 5 || isMenuOpen) {
            header.classList.remove("header-hidden");
        }
        else if (currentScrollY > lastScrollY) {
            header.classList.add("header-hidden");
        }
        else if (currentScrollY < lastScrollY) {
            header.classList.remove("header-hidden");
        }

        lastScrollY = currentScrollY;

    }, { passive: true });
}

async function updateAuthUI() {
    const client = window.supabaseClient;

    if (!client) return;

    const desktopAuth = document.querySelector(".header-auth");
    const mobileAuth = document.querySelector(".mobile-auth");

    if (!desktopAuth || !mobileAuth) return;

    try {
        const { data: { session }, error } = await client.auth.getSession();

        if (error) throw error;

        const isLoggedIn = !!session?.user;

        const authLinks = [
            ...desktopAuth.querySelectorAll(
                'a[href="/pages/auth/login.html"], a[href="/pages/auth/register.html"]'
            ),
            ...mobileAuth.querySelectorAll(
                'a[href="/pages/auth/login.html"], a[href="/pages/auth/register.html"]'
            )
        ];

        authLinks.forEach(link => {
            link.hidden = isLoggedIn;
        });

        const accountButtons = [
            document.getElementById("desktop-account-btn"),
            document.getElementById("mobile-account-btn")
        ];

        accountButtons.forEach(button => {
            if (button) button.hidden = !isLoggedIn;
        });

        if (!isLoggedIn) return;

        const user = session.user;

        let avatarUrl = user.user_metadata?.avatar_url || "";

        // Get the latest avatar from the user's profile
        const { data: profile } = await client
            .from("profiles")
            .select("avatar_url")
            .eq("id", user.id)
            .maybeSingle();

        if (profile?.avatar_url) {
            avatarUrl = profile.avatar_url;
        }

        accountButtons.forEach(button => {
            if (!button) return;

            const image = button.querySelector(".account-avatar img");
            const fallback = button.querySelector(".account-avatar-fallback");

            const defaultAvatar = "/assets/images/branding/default-avatar.jpg";

            image.onerror = () => {
                image.onerror = null;
                image.src = defaultAvatar;
            };

            image.src = avatarUrl || defaultAvatar;
            image.style.display = "block";
            fallback.style.display = "none";
        });

        updateAccountLabels();

    } catch (error) {
        console.error("Header authentication error:", error);
    }
}

function updateAccountLabels() {
    const label = getLanguage() === "ar"
        ? "حسابي"
        : "My Account";

    document.querySelectorAll(".account-label").forEach(element => {
        element.textContent = label;
    });
}

function updateHeaderControls() {
    const language = getLanguage();
    const theme = getTheme();

    const languageButton = document.getElementById("language-toggle");
    const themeButton = document.getElementById("theme-toggle");

    if (languageButton) {
        languageButton.classList.toggle("is-ar", language === "ar");

        languageButton.setAttribute(
            "aria-label",
            language === "en" ? "Switch to Arabic" : "Switch to English"
        );
    }

    if (themeButton) {
        const isDark = theme === "dark";

        themeButton.classList.toggle("is-dark", isDark);

        themeButton.setAttribute(
            "aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );

        themeButton.setAttribute(
            "title",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );
    }
}