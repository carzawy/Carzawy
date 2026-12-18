
export function getTheme() {
    return localStorage.getItem("carzawy-theme") || "light";
}

export function setTheme(theme) {
    if (!["light", "dark"].includes(theme)) return;

    localStorage.setItem("carzawy-theme", theme);

    document.documentElement.dataset.theme = theme;

    window.dispatchEvent(new CustomEvent("themeChanged", {
        detail: { theme }
    }));
}

export function toggleTheme() {
    setTheme(getTheme() === "light" ? "dark" : "light");
}

export function initializeTheme() {
    setTheme(getTheme());
}

// ==========================================
// CARZAWY - Automatic Theme Logo Switching
// ==========================================

function updateThemeLogos() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const isDark = currentTheme === 'dark';

    document.querySelectorAll('[data-light-logo][data-dark-logo]').forEach(logo => {
        const newLogo = isDark
            ? logo.dataset.darkLogo
            : logo.dataset.lightLogo;

        if (logo.getAttribute('src') !== newLogo) {
            logo.setAttribute('src', newLogo);
        }
    });
}

// Initial update
updateThemeLogos();

// Automatically detect theme changes and newly rendered logos
const logoObserver = new MutationObserver(() => {
    updateThemeLogos();
});

logoObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
    childList: true,
    subtree: true
});