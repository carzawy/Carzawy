
/* =========================================================
   CARZAWY ADMIN DASHBOARD
   OVERVIEW • AUTHENTICATION • ANALYTICS
========================================================= */

const supabase = window.supabaseClient;
const LOGIN_URL = "/pages/auth/login.html";

const elements = {
    loading: document.getElementById("adminLoading"),
    app: document.getElementById("adminApp"),
    sidebar: document.getElementById("adminSidebar"),
    overlay: document.getElementById("sidebarOverlay"),
    toast: document.getElementById("adminToast")
};

let currentAdmin = null;

const chartInstances = {
    activity: null,
    distribution: null
};


/* =========================================================
   HELPERS
========================================================= */

function showToast(message, type = "success") {
    const toast = elements.toast;

    toast.textContent = message;
    toast.className = `admin-toast show ${type === "error" ? "error" : ""}`;

    clearTimeout(showToast.timeout);

    showToast.timeout = setTimeout(() => {
        toast.className = "admin-toast";
    }, 3500);
}


function formatNumber(value) {
    return Number(value || 0).toLocaleString("en-US");
}


function formatDate(date) {
    return new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(date);
}


function formatDateTime(date) {
    if (!date) return "Unknown date";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Unknown date";
    }

    return new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(parsedDate);
}


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


function showDashboard() {
    elements.loading.style.display = "none";
    elements.app.hidden = false;
}


function redirectToLogin() {
    window.location.replace(LOGIN_URL);
}


function getThemeColors() {
    const isDark = document.documentElement.dataset.theme === "dark";

    return {
        text: isDark ? "#D5E0DF" : "#526365",
        muted: isDark ? "#91A4A3" : "#879594",
        grid: isDark ? "rgba(255,255,255,0.08)" : "rgba(10,59,66,0.09)",
        tooltipBackground: isDark ? "#192729" : "#FFFFFF",
        tooltipText: isDark ? "#F4F1EA" : "#20292A",
        gold: "#C29A2B",
        teal: "#0A3B42"
    };
}



/* =========================================================
   AUTHENTICATION & ADMIN AUTHORIZATION
========================================================= */

async function verifyAdmin() {
    if (!supabase) {
        throw new Error("Supabase connection is unavailable.");
    }

    const {
        data: { session },
        error: sessionError
    } = await supabase.auth.getSession();

    if (sessionError) {
        throw sessionError;
    }

    if (!session) {
        redirectToLogin();
        return false;
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, role, full_name, is_active, deleted_at")
        .eq("id", session.user.id)
        .maybeSingle();

    if (profileError) {
        console.error("Admin profile verification:", profileError);

        throw new Error(
            "Unable to verify administrator permissions."
        );
    }

    if (
        !profile ||
        profile.role !== "admin" ||
        profile.is_active !== true ||
        profile.deleted_at !== null
    ) {
        await supabase.auth.signOut();
        redirectToLogin();
        return false;
    }

    currentAdmin = {
        id: profile.id,
        name: profile.full_name || "Administrator",
        email: session.user.email || ""
    };

    return true;
}


/* =========================================================
   ADMIN PROFILE
========================================================= */

function renderAdminProfile() {
    const name = currentAdmin.name;

    document.getElementById("profileName").textContent = name;
    document.getElementById("welcomeName").textContent = name;

    document.getElementById("profileAvatar").textContent =
        name.trim().charAt(0).toUpperCase() || "A";
}


/* =========================================================
   DATABASE COUNT HELPER
========================================================= */

async function getCount(table, configureQuery) {
    let query = supabase
        .from(table)
        .select("*", {
            count: "exact",
            head: true
        });

    if (configureQuery) {
        query = configureQuery(query);
    }

    const { count, error, status } = await query;

    if (error) {
        console.error(`Statistics error (${table}):`, {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint,
            status
        });

        return {
            value: null,
            error: true
        };
    }

    return {
        value: count ?? 0,
        error: false
    };
}


/* =========================================================
   DASHBOARD STATISTICS
========================================================= */

async function loadStatistics() {
    const queries = [
        getCount("profiles", query =>
            query.is("deleted_at", null)
        ),

        getCount("listings", query =>
            query.eq("status", "published")
        ),

        getCount("dealerships"),

        getCount("payment_transactions", query =>
            query.in("status", ["pending", "under_review"])
        ),

        getCount("part_requests", query =>
            query.in("status", ["open", "quoted"])
        ),

        getCount("support_tickets", query =>
            query.in("status", [
                "open",
                "in_progress",
                "waiting_customer"
            ])
        )
    ];

    const results = await Promise.all(queries);

    const ids = [
        "statUsers",
        "statListings",
        "statDealerships",
        "statPayments",
        "statParts",
        "statSupport"
    ];

    let failedQueries = 0;

    results.forEach((result, index) => {
        const element = document.getElementById(ids[index]);

        if (!element) return;

        if (result.error) {
            element.textContent = "—";
            failedQueries++;
            return;
        }

        element.textContent = formatNumber(result.value);
    });

    return {
        success: failedQueries === 0,
        failedQueries
    };
}


/* =========================================================
   CHART LOADING STATES
========================================================= */

function setChartLoading(elementId, message, visible = true) {
    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;
    element.style.display = visible ? "flex" : "none";
}


function showChartError(elementId, message) {
    setChartLoading(elementId, message, true);
}


/* =========================================================
   PLATFORM ACTIVITY DATA
   LAST 7 DAYS
========================================================= */

function getLocalDayRange(date) {
    const start = new Date(date);

    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    return {
        start: start.toISOString(),
        end: end.toISOString()
    };
}


async function loadPlatformActivityData() {
    const days = [];

    const today = new Date();

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);

        date.setDate(today.getDate() - i);

        const range = getLocalDayRange(date);

        days.push({
            date,
            label: new Intl.DateTimeFormat("en-US", {
                weekday: "short"
            }).format(date),
            start: range.start,
            end: range.end
        });
    }

    const results = await Promise.all(
        days.map(day =>
            getCount("listings", query =>
                query
                    .gte("created_at", day.start)
                    .lt("created_at", day.end)
            )
        )
    );

    if (results.some(result => result.error)) {
        throw new Error(
            "Unable to retrieve listing activity from the database."
        );
    }

    return {
        labels: days.map(day => day.label),
        values: results.map(result => result.value)
    };
}


/* =========================================================
   LISTING DISTRIBUTION DATA
========================================================= */

const listingStatuses = [
    {
        value: "published",
        label: "Published"
    },
    {
        value: "pending",
        label: "Pending"
    },
    {
        value: "draft",
        label: "Draft"
    },
    {
        value: "sold",
        label: "Sold"
    },
    {
        value: "rejected",
        label: "Rejected"
    },
    {
        value: "archived",
        label: "Archived"
    },
    {
        value: "expired",
        label: "Expired"
    }
];


async function loadListingDistributionData() {
    const results = await Promise.all(
        listingStatuses.map(status =>
            getCount("listings", query =>
                query.eq("status", status.value)
            )
        )
    );

    if (results.some(result => result.error)) {
        throw new Error(
            "Unable to retrieve listing status information."
        );
    }

    return {
        labels: listingStatuses.map(status => status.label),
        values: results.map(result => result.value)
    };
}


/* =========================================================
   CHART CONFIGURATION
========================================================= */

function createActivityChart(data) {
    const canvas = document.getElementById(
        "platformActivityChart"
    );

    if (!canvas || !window.Chart) {
        throw new Error("Chart.js is unavailable.");
    }

    if (chartInstances.activity) {
        chartInstances.activity.destroy();
    }

    const colors = getThemeColors();

    chartInstances.activity = new Chart(canvas, {
        type: "line",

        data: {
            labels: data.labels,

            datasets: [
                {
                    label: "New Listings",

                    data: data.values,

                    borderColor: colors.gold,
                    backgroundColor: "rgba(194,154,43,0.12)",

                    borderWidth: 3,

                    pointBackgroundColor: colors.gold,
                    pointBorderColor: "#FFFFFF",
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7,

                    tension: 0.38,
                    fill: true
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    backgroundColor: colors.tooltipBackground,
                    titleColor: colors.tooltipText,
                    bodyColor: colors.tooltipText,

                    borderColor: colors.grid,
                    borderWidth: 1,

                    padding: 12,

                    displayColors: false
                }
            },

            scales: {
                x: {
                    grid: {
                        display: false
                    },

                    border: {
                        display: false
                    },

                    ticks: {
                        color: colors.muted,
                        font: {
                            family: "Manrope",
                            size: 11
                        }
                    }
                },

                y: {
                    beginAtZero: true,

                    ticks: {
                        precision: 0,
                        color: colors.muted,
                        font: {
                            family: "Manrope",
                            size: 11
                        }
                    },

                    grid: {
                        color: colors.grid,
                        drawBorder: false
                    },

                    border: {
                        display: false,
                        dash: [4, 4]
                    }
                }
            }
        }
    });
}


/* =========================================================
   LISTING DISTRIBUTION CHART
========================================================= */

function createDistributionChart(data) {
    const canvas = document.getElementById(
        "listingDistributionChart"
    );

    if (!canvas || !window.Chart) {
        throw new Error("Chart.js is unavailable.");
    }

    if (chartInstances.distribution) {
        chartInstances.distribution.destroy();
    }

    const colors = getThemeColors();

    const hasData = data.values.some(value => value > 0);

    if (!hasData) {
        setChartLoading(
            "listingChartLoading",
            "No vehicle listings available yet.",
            true
        );

        return;
    }

    chartInstances.distribution = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: data.labels,

            datasets: [
                {
                    data: data.values,

                    backgroundColor: [
                        "#0A7C70",
                        "#D49B35",
                        "#6686D8",
                        "#8B70BD",
                        "#C65D5D",
                        "#839392",
                        "#B1A78E"
                    ],

                    borderColor: document.body.classList.contains("dark-theme")
                        ? "#192729"
                        : "#FFFFFF",

                    borderWidth: 3,
                    hoverOffset: 7
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            cutout: "70%",

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        color: colors.text,

                        padding: 15,

                        usePointStyle: true,
                        pointStyle: "circle",

                        boxWidth: 8,
                        boxHeight: 8,

                        font: {
                            family: "Manrope",
                            size: 10
                        }
                    }
                },

                tooltip: {
                    backgroundColor: colors.tooltipBackground,
                    titleColor: colors.tooltipText,
                    bodyColor: colors.tooltipText,

                    borderColor: colors.grid,
                    borderWidth: 1,

                    padding: 12
                }
            }
        }
    });
}


/* =========================================================
   ANALYTICS THEME UPDATE
========================================================= */

function updateChartsTheme() {
    const colors = getThemeColors();

    if (chartInstances.activity) {
        const chart = chartInstances.activity;

        chart.options.scales.x.ticks.color = colors.muted;
        chart.options.scales.y.ticks.color = colors.muted;
        chart.options.scales.y.grid.color = colors.grid;

        chart.options.plugins.tooltip.backgroundColor =
            colors.tooltipBackground;

        chart.options.plugins.tooltip.titleColor =
            colors.tooltipText;

        chart.options.plugins.tooltip.bodyColor =
            colors.tooltipText;

        chart.update();
    }

    if (chartInstances.distribution) {
        const chart = chartInstances.distribution;

        chart.options.plugins.legend.labels.color = colors.text;

        chart.options.plugins.tooltip.backgroundColor =
            colors.tooltipBackground;

        chart.options.plugins.tooltip.titleColor =
            colors.tooltipText;

        chart.options.plugins.tooltip.bodyColor =
            colors.tooltipText;

        chart.data.datasets[0].borderColor =
            document.body.classList.contains("dark-theme")
                ? "#192729"
                : "#FFFFFF";

        chart.update();
    }
}


/* =========================================================
   LOAD ANALYTICS CHARTS
========================================================= */

async function loadAnalyticsCharts() {
    if (!window.Chart) {
        showChartError(
            "platformChartLoading",
            "Chart library could not be loaded."
        );

        showChartError(
            "listingChartLoading",
            "Chart library could not be loaded."
        );

        return false;
    }

    setChartLoading(
        "platformChartLoading",
        "Loading platform activity..."
    );

    setChartLoading(
        "listingChartLoading",
        "Loading listing distribution..."
    );

    const results = await Promise.allSettled([
        loadPlatformActivityData(),
        loadListingDistributionData()
    ]);

    let success = true;

    // Platform Activity
    if (results[0].status === "fulfilled") {
        try {
            createActivityChart(results[0].value);

            setChartLoading(
                "platformChartLoading",
                "",
                false
            );

        } catch (error) {
            console.error("Platform chart rendering:", error);

            showChartError(
                "platformChartLoading",
                "Unable to display platform activity."
            );

            success = false;
        }

    } else {
        console.error(
            "Platform activity loading:",
            results[0].reason
        );

        showChartError(
            "platformChartLoading",
            "Unable to load platform activity."
        );

        success = false;
    }


    // Listing Distribution
    if (results[1].status === "fulfilled") {
        try {
            createDistributionChart(results[1].value);

            const hasData = results[1].value.values.some(
                value => value > 0
            );

            if (hasData) {
                setChartLoading(
                    "listingChartLoading",
                    "",
                    false
                );
            }

        } catch (error) {
            console.error("Listing chart rendering:", error);

            showChartError(
                "listingChartLoading",
                "Unable to display listing distribution."
            );

            success = false;
        }

    } else {
        console.error(
            "Listing distribution loading:",
            results[1].reason
        );

        showChartError(
            "listingChartLoading",
            "Unable to load listing distribution."
        );

        success = false;
    }

    return success;
}


/* =========================================================
   RECENT ADMIN ACTIVITY
========================================================= */

function formatActivityDetails(details) {
    if (!details) return "";

    let value = "";

    if (typeof details === "string") {
        value = details;

    } else {
        try {
            value = Object.entries(details)
                .slice(0, 3)
                .map(([key, item]) => {
                    const formattedItem =
                        typeof item === "object" && item !== null
                            ? JSON.stringify(item)
                            : String(item);

                    return `${key}: ${formattedItem}`;
                })
                .join(" · ");

        } catch {
            value = "";
        }
    }

    if (!value) return "";

    return escapeHTML(value.slice(0, 150));
}


async function loadRecentActivity() {
    const container = document.getElementById("recentActivity");

    container.innerHTML =
        '<div class="empty-state">Loading activity...</div>';

    const { data, error } = await supabase
        .from("admin_audit_logs")
        .select("id, action, entity_type, details, created_at")
        .order("created_at", { ascending: false })
        .limit(5);

    if (error) {
        console.error("Activity loading error:", error);

        container.innerHTML =
            '<div class="empty-state">Unable to load recent activity.</div>';

        return false;
    }

    if (!data || data.length === 0) {
        container.innerHTML =
            '<div class="empty-state">No administrative activity recorded yet.</div>';

        return true;
    }

    container.innerHTML = data.map(item => {
        const action = escapeHTML(item.action || "Action");
        const entity = escapeHTML(item.entity_type || "Platform");
        const date = escapeHTML(formatDateTime(item.created_at));
        const details = formatActivityDetails(item.details);

        return `
            <div class="activity-item">
                <span class="activity-dot"></span>

                <div class="activity-text">
                    <strong>${action} · ${entity}</strong>

                    ${details ? `<small>${details}</small>` : ""}

                    <small>${date}</small>
                </div>
            </div>
        `;
    }).join("");

    return true;
}


/* =========================================================
   DASHBOARD REFRESH
========================================================= */

async function refreshDashboard() {
    const button = document.getElementById("refreshDashboard");

    button.disabled = true;
    button.style.opacity = ".6";

    try {
        const [
            statisticsResult,
            activityResult,
            chartsResult
        ] = await Promise.all([
            loadStatistics(),
            loadRecentActivity(),
            loadAnalyticsCharts()
        ]);

        if (
            !statisticsResult.success ||
            !activityResult ||
            !chartsResult
        ) {
            showToast(
                "Some dashboard data could not be loaded.",
                "error"
            );

            return;
        }

        showToast("Dashboard data refreshed successfully.");

    } catch (error) {
        console.error("Dashboard refresh:", error);

        showToast(
            "Unable to refresh dashboard data.",
            "error"
        );

    } finally {
        button.disabled = false;
        button.style.opacity = "1";
    }
}



/* =========================================================
   NAVIGATION
========================================================= */

const placeholderElement = document.getElementById("page-placeholder");

const defaultPlaceholderHTML = placeholderElement.innerHTML;

let financePageHTML = null;
let subscriptionsPageHTML = null;
let customersPageHTML = null;

let activeModuleRequest = 0;

const pageNames = {
    overview: "Overview",
    customers: "Users & Dealerships",
    automotive: "Car Catalogue",
    marketplace: "Marketplace",
    "spare-parts": "Spare Parts",
    finance: "Payments",
    subscriptions: "Subscriptions",
    content: "Content & Ads",
    support: "Support Center",
    analytics: "Analytics & Reports",
    settings: "Platform Settings",
    activity: "Admin Activity"
};

const pageModules = {
    finance: {
        name: "Payments",
        html: "/admin/pages/finance/index.html",
        module: "./pages/finance.js",
        getCache: () => financePageHTML,
        setCache: html => {
            financePageHTML = html;
        }
    },

    subscriptions: {
        name: "Subscriptions",
        html: "/admin/pages/subscriptions/index.html",
        module: "./pages/subscriptions.js",
        getCache: () => subscriptionsPageHTML,
        setCache: html => {
            subscriptionsPageHTML = html;
        }
    },

    customers: {
        name: "Users & Dealerships",
        html: "/admin/pages/customers/index.html",
        module: "./pages/customers.js",
        getCache: () => customersPageHTML,
        setCache: html => {
            customersPageHTML = html;
        }
    }
};


async function navigateTo(page) {
    const title = pageNames[page];

    if (!title) return;

    const requestId = ++activeModuleRequest;

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.page === page
        );
    });

    document.getElementById("breadcrumbCurrent").textContent = title;

    const overview = document.getElementById("page-overview");
    const placeholder = document.getElementById("page-placeholder");

    closeMobileSidebar();

    // OVERVIEW
    if (page === "overview") {
        overview.classList.add("active");
        placeholder.classList.remove("active");
        placeholder.innerHTML = defaultPlaceholderHTML;
        return;
    }

    overview.classList.remove("active");
    placeholder.classList.add("active");

    // MODULE CONFIGURATION
    const config = pageModules[page];

    // TEMPORARY PLACEHOLDER MODULES
    if (!config) {
        placeholder.innerHTML = defaultPlaceholderHTML;

        document.getElementById("placeholderTitle").textContent = title;

        document.getElementById("placeholderDescription").textContent =
            `${title} management will be implemented in the next development stage.`;

        return;
    }

    const moduleName = config.name;

    placeholder.innerHTML = `
        <div class="module-loading">
            <span class="finance-loading-spinner"></span>
            <p>Loading ${moduleName} Management...</p>
        </div>
    `;

    try {
        let cachedHTML = config.getCache();

        // LOAD HTML
        if (!cachedHTML) {
            const response = await fetch(config.html, {
                method: "GET",
                cache: "no-cache"
            });

            if (!response.ok) {
                throw new Error(
                    `${moduleName} page could not be loaded (${response.status}).`
                );
            }

            cachedHTML = await response.text();

            config.setCache(cachedHTML);
        }

        // IGNORE OUTDATED REQUESTS
        if (requestId !== activeModuleRequest) return;

        placeholder.innerHTML = cachedHTML;

        // LOAD MODULE
        const module = await import(config.module);

        // IGNORE OUTDATED REQUESTS
        if (requestId !== activeModuleRequest) return;

        if (typeof module.init !== "function") {
            throw new Error(
                `${moduleName} module does not export an init() function.`
            );
        }

        await module.init();

    } catch (error) {
        if (requestId !== activeModuleRequest) return;

        console.error(`${moduleName} module loading:`, error);

        placeholder.innerHTML = `
            <div class="empty-state module-error">
                <h2>Unable to Load ${escapeHTML(moduleName)}</h2>
                <p>${escapeHTML(error.message)}</p>

                <button
                    class="refresh-button"
                    id="retryModuleLoading"
                >
                    Try Again
                </button>
            </div>
        `;

        document.getElementById("retryModuleLoading")
            ?.addEventListener("click", () => navigateTo(page));
    }
}


/* =========================================================
   MOBILE SIDEBAR
========================================================= */

function openMobileSidebar() {
    elements.sidebar.classList.add("open");
    elements.overlay.classList.add("show");
}


function closeMobileSidebar() {
    elements.sidebar.classList.remove("open");
    elements.overlay.classList.remove("show");
}


/* =========================================================
   THEME
========================================================= */


/* =========================================================
   THEME — SHARED CARZAWY THEME SYSTEM
========================================================= */

function initializeTheme() {
    const root = document.documentElement;
    const body = document.body;
    const themeToggle = document.getElementById("themeToggle");

    function applyTheme(theme) {
        if (!["light", "dark"].includes(theme)) return;

        // Keep both theme systems synchronized
        root.dataset.theme = theme;
        body.classList.toggle("dark-theme", theme === "dark");

        localStorage.setItem("carzawy-theme", theme);
        localStorage.setItem("carzawy-admin-theme", theme);

        updateChartsTheme();
    }

    // Load saved theme
    const savedTheme =
        localStorage.getItem("carzawy-theme") ||
        localStorage.getItem("carzawy-admin-theme") ||
        "light";

    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const newTheme = root.dataset.theme === "dark"
                ? "light"
                : "dark";

            applyTheme(newTheme);
        });
    }

    // Listen for theme changes from other components
    window.addEventListener("themeChanged", event => {
        applyTheme(event.detail?.theme);
    });
}


/* =========================================================
   DATE
========================================================= */

function initializeDate() {
    const today = new Date();

    document.getElementById("currentDate").textContent =
        formatDate(today);

    document.getElementById("welcomeDate").textContent =
        formatDate(today);
}


/* =========================================================
   DATABASE STATUS
========================================================= */

async function checkDatabaseStatus() {
    const status = document.getElementById("databaseStatus");

    status.textContent = "Checking...";
    status.style.color = "";

    const { error } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", currentAdmin.id)
        .maybeSingle();

    if (error) {
        console.error("Database status check:", error);

        status.textContent = "Connection Issue";
        status.style.color = "#D84C4C";

        return false;
    }

    status.textContent = "Connected";
    status.style.color = "#23865B";

    return true;
}


/* =========================================================
   EVENT LISTENERS
========================================================= */

function initializeEvents() {
    document.querySelectorAll("[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            navigateTo(button.dataset.page);
        });
    });

    document.getElementById("mobileMenu").addEventListener(
        "click",
        openMobileSidebar
    );

    document.getElementById("sidebarClose").addEventListener(
        "click",
        closeMobileSidebar
    );

    elements.overlay.addEventListener(
        "click",
        closeMobileSidebar
    );

    document.getElementById("refreshDashboard").addEventListener(
        "click",
        refreshDashboard
    );

    document.getElementById("logoutButton").addEventListener(
        "click",
        async () => {
            const confirmed = window.confirm(
                "Are you sure you want to sign out?"
            );

            if (!confirmed) return;

            const { error } = await supabase.auth.signOut();

            if (error) {
                showToast("Unable to sign out.", "error");
                return;
            }

            redirectToLogin();
        }
    );

    window.addEventListener("resize", () => {
        if (window.innerWidth > 760) {
            closeMobileSidebar();
        }
    });
}


/* =========================================================
   AUTH SESSION MONITOR
========================================================= */

function monitorAuthSession() {
    supabase.auth.onAuthStateChange(event => {
        if (event === "SIGNED_OUT") {
            redirectToLogin();
        }
    });
}


/* =========================================================
   INITIALIZATION
========================================================= */

async function initializeDashboard() {
    try {
        const authorized = await verifyAdmin();

        if (!authorized) return;

        renderAdminProfile();
        initializeDate();
        initializeTheme();
        initializeEvents();
        monitorAuthSession();

        showDashboard();

        const [
            statisticsResult,
            activityResult,
            databaseResult,
            chartsResult
        ] = await Promise.all([
            loadStatistics(),
            loadRecentActivity(),
            checkDatabaseStatus(),
            loadAnalyticsCharts()
        ]);

        if (
            !statisticsResult.success ||
            !activityResult ||
            !databaseResult ||
            !chartsResult
        ) {
            console.warn(
                "Dashboard initialized with partial data."
            );
        }

    } catch (error) {
        console.error("Carzawy Admin:", error);

        elements.loading.innerHTML = `
            <div class="loading-brand">
                <span class="loading-mark">C</span>
                <span>CARZAWY</span>
            </div>

            <p style="color:#D84C4C;text-align:center;max-width:320px;line-height:1.8">
                ${escapeHTML(
                    error.message || "Unable to initialize dashboard."
                )}
            </p>

            <button
                onclick="location.reload()"
                style="padding:11px 20px;border:0;border-radius:8px;background:#0A3B42;color:white;cursor:pointer"
            >
                Try Again
            </button>
        `;
    }
}


initializeDashboard();