
/* =========================================
   CARZAWY - ADMIN DASHBOARD
   OVERVIEW & AUTHENTICATION
========================================= */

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

/* =========================================
   HELPERS
========================================= */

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

/* =========================================
   AUTHENTICATION & ADMIN AUTHORIZATION
========================================= */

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
        throw new Error("Unable to verify administrator permissions.");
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

/* =========================================
   ADMIN PROFILE
========================================= */

function renderAdminProfile() {
    const name = currentAdmin.name;

    document.getElementById("profileName").textContent = name;
    document.getElementById("welcomeName").textContent = name;

    document.getElementById("profileAvatar").textContent =
        name.trim().charAt(0).toUpperCase() || "A";
}

/* =========================================
   DASHBOARD STATISTICS
========================================= */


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

    const { count, error, status, statusText } = await query;

    if (error) {
        console.log("PAYMENT ERROR DETAILS:", JSON.stringify(error, null, 2));
        console.error(`Statistics error (${table}):`, {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint,
            status,
            statusText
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

async function loadStatistics() {
    const queries = [
        // Registered users excluding deleted accounts
        getCount("profiles", query =>
            query.is("deleted_at", null)
        ),

        // Published vehicle listings
        getCount("listings", query =>
            query.eq("status", "published")
        ),

        // Registered dealerships
        getCount("dealerships"),

        // Payments awaiting admin review
        getCount("payment_transactions", query =>
            query.in("status", ["pending", "under_review"])
        ),

        // Open spare-part requests
        getCount("part_requests", query =>
            query.in("status", ["open", "quoted"])
        ),

        // Unresolved support tickets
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

/* =========================================
   RECENT ADMIN ACTIVITY
========================================= */

function formatActivityDetails(details) {
    if (!details) return "";

    let value = "";

    if (typeof details === "string") {
        value = details;
    } else {
        try {
            value = Object.entries(details)
                .slice(0, 3)
                .map(([key, item]) => `${key}: ${item}`)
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

/* =========================================
   DASHBOARD REFRESH
========================================= */

async function refreshDashboard() {
    const button = document.getElementById("refreshDashboard");

    button.disabled = true;
    button.style.opacity = ".6";

    try {
        const [statisticsResult, activityResult] = await Promise.all([
            loadStatistics(),
            loadRecentActivity()
        ]);

        if (!statisticsResult.success || !activityResult) {
            showToast(
                "Some dashboard data could not be loaded.",
                "error"
            );
            return;
        }

        showToast("Dashboard data refreshed successfully.");

    } catch (error) {
        console.error("Dashboard refresh:", error);
        showToast("Unable to refresh dashboard data.", "error");

    } finally {
        button.disabled = false;
        button.style.opacity = "1";
    }
}

/* =========================================
   NAVIGATION
========================================= */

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

function navigateTo(page) {
    const title = pageNames[page];

    if (!title) return;

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.page === page
        );
    });

    document.getElementById("breadcrumbCurrent").textContent = title;

    const overview = document.getElementById("page-overview");
    const placeholder = document.getElementById("page-placeholder");

    if (page === "overview") {
        overview.classList.add("active");
        placeholder.classList.remove("active");
    } else {
        overview.classList.remove("active");
        placeholder.classList.add("active");

        document.getElementById("placeholderTitle").textContent = title;

        document.getElementById("placeholderDescription").textContent =
            `${title} management will be implemented in the next development stage.`;
    }

    closeMobileSidebar();
}

/* =========================================
   MOBILE SIDEBAR
========================================= */

function openMobileSidebar() {
    elements.sidebar.classList.add("open");
    elements.overlay.classList.add("show");
}

function closeMobileSidebar() {
    elements.sidebar.classList.remove("open");
    elements.overlay.classList.remove("show");
}

/* =========================================
   THEME
========================================= */

function initializeTheme() {
    const savedTheme = localStorage.getItem("carzawy-admin-theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-theme");
    }

    document.getElementById("themeToggle").addEventListener("click", () => {
        const isDark = document.body.classList.toggle("dark-theme");

        localStorage.setItem(
            "carzawy-admin-theme",
            isDark ? "dark" : "light"
        );
    });
}

/* =========================================
   DATE
========================================= */

function initializeDate() {
    const today = new Date();

    document.getElementById("currentDate").textContent =
        formatDate(today);

    document.getElementById("welcomeDate").textContent =
        formatDate(today);
}

/* =========================================
   DATABASE STATUS
========================================= */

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

/* =========================================
   EVENT LISTENERS
========================================= */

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

/* =========================================
   AUTH SESSION MONITOR
========================================= */

function monitorAuthSession() {
    supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") {
            redirectToLogin();
        }
    });
}

/* =========================================
   INITIALIZATION
========================================= */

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

        const [statisticsResult, activityResult, databaseResult] =
            await Promise.all([
                loadStatistics(),
                loadRecentActivity(),
                checkDatabaseStatus()
            ]);

        if (
            !statisticsResult.success ||
            !activityResult ||
            !databaseResult
        ) {
            console.warn("Dashboard initialized with partial data.");
        }

    } catch (error) {
        console.error("Carzawy Admin:", error);

        elements.loading.innerHTML = `
            <div class="loading-brand">
                <span class="loading-mark">C</span>
                <span>CARZAWY</span>
            </div>

            <p style="color:#D84C4C;text-align:center;max-width:320px;line-height:1.8">
                ${escapeHTML(error.message || "Unable to initialize dashboard.")}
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