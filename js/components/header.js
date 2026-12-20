
import {
    getLanguage,
    setLanguage,
    applyTranslations
} from "../core/language.js";

import {
    getTheme,
    toggleTheme
} from "../core/theme.js";

const DEFAULT_AVATAR = "/assets/images/branding/default-avatar.jpg";

let isSigningOut = false;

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
                                <img src="/assets/images/flags/uk.png"
                                     class="thumb-flag thumb-flag-en"
                                     alt="English">
                                <img src="/assets/images/flags/egypt.png"
                                     class="thumb-flag thumb-flag-ar"
                                     alt="Arabic">
                            </span>

                            <span class="language-switch-label label-ar">EN</span>
                            <span class="language-switch-label label-en">AR</span>
                        </span>
                    </button>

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

                        <a href="/pages/auth/login.html"
                           class="login-btn"
                           data-i18n="signIn"></a>

                        <a href="/pages/auth/register.html"
                           class="register-btn"
                           data-i18n="createAccount"></a>

                        <!-- DESKTOP ACCOUNT MENU -->
                        <div class="account-menu" id="desktop-account-menu" hidden>

                            <button
                                class="account-btn account-menu-trigger"
                                id="desktop-account-btn"
                                type="button"
                                aria-expanded="false"
                                aria-haspopup="true"
                            >
                                <span class="account-avatar">
                                    <img src="${DEFAULT_AVATAR}" alt="Account">
                                    <span class="account-avatar-fallback">👤</span>
                                </span>

                                <span class="account-label">My Account</span>

                                <svg class="account-chevron" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="m7 10 5 5 5-5"></path>
                                </svg>
                            </button>

                            <div class="account-dropdown"
                                 id="desktop-account-dropdown"
                                 hidden>

                                <div class="account-dropdown-header">

                                    <div class="account-dropdown-avatar">
                                        <img src="${DEFAULT_AVATAR}" alt="Account">
                                    </div>

                                    <div class="account-dropdown-identity">
                                        <span class="account-dropdown-welcome">
                                            Welcome back
                                        </span>

                                        <strong class="account-dropdown-name"></strong>
                                    </div>
                                </div>

                                <div class="account-dropdown-links">

                                    <a href="/pages/account/my-account.html"
                                       class="account-dropdown-item">

                                        <span class="account-dropdown-icon">
                                            <svg viewBox="0 0 24 24">
                                                <circle cx="12" cy="8" r="4"></circle>
                                                <path d="M5 21a7 7 0 0 1 14 0"></path>
                                            </svg>
                                        </span>

                                        <span data-account-label="myAccount">
                                            My Account
                                        </span>

                                        <svg class="account-item-arrow" viewBox="0 0 24 24">
                                            <path d="m9 18 6-6-6-6"></path>
                                        </svg>
                                    </a>

                                    <a href="/admin/index.html"
                                       class="account-dropdown-item admin-dashboard-item"
                                       data-admin-only
                                       hidden>

                                        <span class="account-dropdown-icon dashboard-icon">
                                            <svg viewBox="0 0 24 24">
                                                <rect x="3" y="3" width="8" height="8" rx="2"></rect>
                                                <rect x="13" y="3" width="8" height="5" rx="2"></rect>
                                                <rect x="13" y="10" width="8" height="11" rx="2"></rect>
                                                <rect x="3" y="13" width="8" height="8" rx="2"></rect>
                                            </svg>
                                        </span>

                                        <span data-account-label="dashboard">
                                            Dashboard
                                        </span>

                                        <svg class="account-item-arrow" viewBox="0 0 24 24">
                                            <path d="m9 18 6-6-6-6"></path>
                                        </svg>
                                    </a>

                                    <hr class="account-dropdown-divider">

                                    <!-- SIGN OUT -->
                                    <button
                                        type="button"
                                        class="account-dropdown-item account-signout-item"
                                        data-sign-out
                                    >
                                        <span class="account-dropdown-icon signout-icon">
                                            <svg viewBox="0 0 24 24">
                                                <path d="M10 17l5-5-5-5"></path>
                                                <path d="M15 12H3"></path>
                                                <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"></path>
                                            </svg>
                                        </span>

                                        <span data-account-label="signOut">
                                            Sign Out
                                        </span>
                                    </button>

                                </div>
                            </div>
                        </div>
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

                    <!-- MOBILE ACCOUNT MENU -->
                    <div class="account-menu mobile-account-menu"
                         id="mobile-account-menu"
                         hidden>

                        <button
                            class="account-btn account-menu-trigger"
                            id="mobile-account-btn"
                            type="button"
                            aria-expanded="false"
                            aria-haspopup="true"
                        >
                            <span class="account-avatar">
                                <img src="${DEFAULT_AVATAR}" alt="Account">
                                <span class="account-avatar-fallback">👤</span>
                            </span>

                            <span class="account-label">My Account</span>

                            <svg class="account-chevron" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="m7 10 5 5 5-5"></path>
                            </svg>
                        </button>

                        <div class="account-dropdown"
                             id="mobile-account-dropdown"
                             hidden>

                            <div class="account-dropdown-header">

                                <div class="account-dropdown-avatar">
                                    <img src="${DEFAULT_AVATAR}" alt="Account">
                                </div>

                                <div class="account-dropdown-identity">
                                    <span class="account-dropdown-welcome">
                                        Welcome back
                                    </span>

                                    <strong class="account-dropdown-name"></strong>
                                </div>
                            </div>

                            <div class="account-dropdown-links">

                                <a href="/pages/account/my-account.html"
                                   class="account-dropdown-item">

                                    <span class="account-dropdown-icon">
                                        <svg viewBox="0 0 24 24">
                                            <circle cx="12" cy="8" r="4"></circle>
                                            <path d="M5 21a7 7 0 0 1 14 0"></path>
                                        </svg>
                                    </span>

                                    <span data-account-label="myAccount">
                                        My Account
                                    </span>

                                    <svg class="account-item-arrow" viewBox="0 0 24 24">
                                        <path d="m9 18 6-6-6-6"></path>
                                    </svg>
                                </a>

                                <a href="/admin/index.html"
                                   class="account-dropdown-item admin-dashboard-item"
                                   data-admin-only
                                   hidden>

                                    <span class="account-dropdown-icon dashboard-icon">
                                        <svg viewBox="0 0 24 24">
                                            <rect x="3" y="3" width="8" height="8" rx="2"></rect>
                                            <rect x="13" y="3" width="8" height="5" rx="2"></rect>
                                            <rect x="13" y="10" width="8" height="11" rx="2"></rect>
                                            <rect x="3" y="13" width="8" height="8" rx="2"></rect>
                                        </svg>
                                    </span>

                                    <span data-account-label="dashboard">
                                        Dashboard
                                    </span>

                                    <svg class="account-item-arrow" viewBox="0 0 24 24">
                                        <path d="m9 18 6-6-6-6"></path>
                                    </svg>
                                </a>

                                <!-- SIGN OUT -->
                                <button
                                    type="button"
                                    class="account-dropdown-item account-signout-item"
                                    data-sign-out
                                >
                                    <span class="account-dropdown-icon signout-icon">
                                        <svg viewBox="0 0 24 24">
                                            <path d="M10 17l5-5-5-5"></path>
                                            <path d="M15 12H3"></path>
                                            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"></path>
                                        </svg>
                                    </span>

                                    <span data-account-label="signOut">
                                        Sign Out
                                    </span>
                                </button>

                            </div>
                        </div>
                    </div>

                </div>
            </nav>
        </header>
    `;

    applyTranslations();
    updateHeaderControls();
    updateAccountLabels();

    updateAuthUI();

    if (window.supabaseClient) {
        window.supabaseClient.auth.onAuthStateChange(() => {
            updateAuthUI();
        });
    }

    // Language
    document.getElementById("language-toggle")
        .addEventListener("click", () => {
            setLanguage(getLanguage() === "en" ? "ar" : "en");

            applyTranslations();
            updateHeaderControls();
            updateAccountLabels();
        });

    // Theme
    document.getElementById("theme-toggle")
        .addEventListener("click", () => {
            toggleTheme();
            updateHeaderControls();
        });

    // Mobile navigation
    document.getElementById("mobile-menu-toggle")
        .addEventListener("click", () => {
            const menu = document.getElementById("mobile-navigation");
            const button = document.getElementById("mobile-menu-toggle");

            const isOpen = menu.classList.toggle("active");

            button.classList.toggle("active", isOpen);
            button.setAttribute("aria-expanded", String(isOpen));
        });

    // Account dropdowns
    document.querySelectorAll(".account-menu-trigger")
        .forEach(button => {
            button.addEventListener("click", event => {
                event.stopPropagation();

                const menu = button.closest(".account-menu");
                const dropdown = menu.querySelector(".account-dropdown");

                const shouldOpen = dropdown.hidden;

                closeAccountDropdowns();

                dropdown.hidden = !shouldOpen;
                button.setAttribute("aria-expanded", String(shouldOpen));

                menu.classList.toggle("is-open", shouldOpen);
            });
        });

    // Sign Out with full-screen loading animation
    document.querySelectorAll("[data-sign-out]")
        .forEach(button => {
            button.addEventListener("click", async () => {

                const client = window.supabaseClient;

                if (!client || isSigningOut) return;

                isSigningOut = true;

                // Disable all sign out buttons
                document.querySelectorAll("[data-sign-out]")
                    .forEach(btn => {
                        btn.disabled = true;
                    });

                // Create full-screen loading overlay
                const overlay = document.createElement("div");

                overlay.className = "signout-loading-screen";

                overlay.innerHTML = `
                    <div class="signout-loading-content">
                        <div class="signout-spinner"></div>
                        <div class="signout-loading-text">
                            Signing Out
                        </div>
                    </div>
                `;

                document.body.appendChild(overlay);

                try {
                    const { error } = await client.auth.signOut();

                    if (error) throw error;

                    // Keep loading screen visible briefly
                    await new Promise(resolve => {
                        setTimeout(resolve, 1500);
                    });

                    // Redirect to homepage
                    window.location.href = "/";

                } catch (error) {
                    console.error("Sign out error:", error);

                    // Remove loading screen if sign out fails
                    overlay.remove();

                    isSigningOut = false;

                    document.querySelectorAll("[data-sign-out]")
                        .forEach(btn => {
                            btn.disabled = false;
                        });

                    alert(
                        getLanguage() === "ar"
                            ? "تعذر تسجيل الخروج. حاول مرة أخرى."
                            : "Could not sign out. Please try again."
                    );
                }
            });
        });

    // Close dropdown when clicking outside
    document.addEventListener("click", event => {
        if (!event.target.closest(".account-menu")) {
            closeAccountDropdowns();
        }
    });

    // Close dropdown with Escape
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeAccountDropdowns();
        }
    });

    // Close mobile navigation when a link is clicked
    document.getElementById("mobile-navigation")
        .querySelectorAll("a")
        .forEach(link => {
            link.addEventListener("click", () => {
                closeAccountDropdowns();

                const menu = document.getElementById("mobile-navigation");
                const button = document.getElementById("mobile-menu-toggle");

                menu.classList.remove("active");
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
        } else if (currentScrollY > lastScrollY) {
            header.classList.add("header-hidden");
        } else if (currentScrollY < lastScrollY) {
            header.classList.remove("header-hidden");
        }

        lastScrollY = currentScrollY;

    }, { passive: true });
}


// =========================================
// ACCOUNT DROPDOWN
// =========================================

function closeAccountDropdowns() {
    document.querySelectorAll(".account-menu").forEach(menu => {
        const dropdown = menu.querySelector(".account-dropdown");
        const button = menu.querySelector(".account-menu-trigger");

        if (dropdown) dropdown.hidden = true;

        if (button) {
            button.setAttribute("aria-expanded", "false");
        }

        menu.classList.remove("is-open");
    });
}


// =========================================
// ACCOUNT NAME
// =========================================

function getAccountName(user) {
    const metadata = user?.user_metadata || {};

    const fullName =
        metadata.full_name ||
        metadata.name ||
        metadata.display_name ||
        metadata.displayName;

    if (fullName && String(fullName).trim()) {
        return String(fullName).trim();
    }

    const firstName =
        metadata.first_name ||
        metadata.firstName ||
        "";

    const lastName =
        metadata.last_name ||
        metadata.lastName ||
        "";

    const combinedName = `${firstName} ${lastName}`.trim();

    if (combinedName) {
        return combinedName;
    }

    return user?.email?.split("@")[0] || "Account";
}


// =========================================
// ACCOUNT AVATARS
// =========================================

function setAccountAvatar(image, avatarUrl) {
    if (!image) return;

    image.onerror = () => {
        if (image.src.endsWith(DEFAULT_AVATAR)) {
            image.onerror = null;

            const fallback = image
                .closest(".account-avatar")
                ?.querySelector(".account-avatar-fallback");

            if (fallback) fallback.style.display = "flex";

            return;
        }

        image.src = DEFAULT_AVATAR;
    };

    image.src = avatarUrl || DEFAULT_AVATAR;

    const fallback = image
        .closest(".account-avatar")
        ?.querySelector(".account-avatar-fallback");

    if (fallback) {
        fallback.style.display = "none";
    }
}


// =========================================
// AUTHENTICATION UI
// =========================================

async function updateAuthUI() {
    const client = window.supabaseClient;

    if (!client) return;

    const desktopAuth = document.querySelector(".header-auth");
    const mobileAuth = document.querySelector(".mobile-auth");

    if (!desktopAuth || !mobileAuth) return;

    try {
        const {
            data: { session },
            error
        } = await client.auth.getSession();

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

        const accountMenus = [
            document.getElementById("desktop-account-menu"),
            document.getElementById("mobile-account-menu")
        ];

        accountMenus.forEach(menu => {
            if (menu) menu.hidden = !isLoggedIn;
        });

        if (!isLoggedIn) {
            closeAccountDropdowns();

            document.querySelectorAll("[data-admin-only]").forEach(element => {
                element.hidden = true;
            });

            return;
        }

        const user = session.user;

        let avatarUrl = user.user_metadata?.avatar_url || "";
        let userRole = "";

        // Load latest profile data
        const { data: profile, error: profileError } = await client
            .from("profiles")
            .select("avatar_url, role")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
            console.error("Could not load account profile:", profileError);
        }

        if (profile?.avatar_url) {
            avatarUrl = profile.avatar_url;
        }

        if (profile?.role) {
            userRole = profile.role;
        }

        const isAdmin = userRole === "admin";

        // Dashboard visibility
        document.querySelectorAll("[data-admin-only]")
            .forEach(element => {
                element.hidden = !isAdmin;
            });

        // Display account name
        const accountName = getAccountName(user);

        document.querySelectorAll(".account-dropdown-name")
            .forEach(element => {
                element.textContent = accountName;
                element.title = user.email || "";
            });

        // Account avatars: header and dropdown, desktop and mobile
        document.querySelectorAll(
            ".account-avatar img, .account-dropdown-avatar img"
        ).forEach(image => {
            setAccountAvatar(image, avatarUrl);
        });

        updateAccountLabels();

    } catch (error) {
        console.error("Header authentication error:", error);
    }
}


// =========================================
// ACCOUNT LABELS
// =========================================

function updateAccountLabels() {
    const language = getLanguage();

    const labels = {
        myAccount: language === "ar" ? "حسابي" : "My Account",
        dashboard: language === "ar" ? "لوحة التحكم" : "Dashboard",
        signOut: language === "ar" ? "تسجيل الخروج" : "Sign Out"
    };

    document.querySelectorAll("[data-account-label]")
        .forEach(element => {
            const key = element.dataset.accountLabel;

            if (labels[key]) {
                element.textContent = labels[key];
            }
        });

    document.querySelectorAll(".account-dropdown-welcome")
        .forEach(element => {
            element.textContent = language === "ar"
                ? "أهلاً بعودتك"
                : "Welcome back";
        });

    document.querySelectorAll(".account-dropdown")
        .forEach(dropdown => {
            dropdown.dir = language === "ar" ? "rtl" : "ltr";
        });
}


// =========================================
// HEADER CONTROLS
// =========================================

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