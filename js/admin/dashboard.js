
/* =========================================
   CARZAWY - ADMIN DASHBOARD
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

    return new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(new Date(date));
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
        .select("*", { count: "exact", head: true });

    if (configureQuery) {
        query = configureQuery(query);
    }

    const { count, error } = await query;

    if (error) {
        console.error(`Statistics error (${table}):`, error.message);
        return null;
    }

    return count ?? 0;
}

async function loadStatistics() {
    const queries = [
        getCount("profiles"),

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
            query.in("status", ["open", "in_progress", "waiting_customer"])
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

    results.forEach((value, index) => {
        const element = document.getElementById(ids[index]);

        element.textContent =
            value === null ? "—" : formatNumber(value);
    });
}

/* =========================================
   RECENT ADMIN ACTIVITY
========================================= */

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

        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML =
            '<div class="empty-state">No administrative activity recorded yet.</div>';

        return;
    }

    container.innerHTML = data.map(item => {
        const action = escapeHTML(item.action || "Action");
        const entity = escapeHTML(item.entity_type || "Platform");
        const date = formatDateTime(item.created_at);

        return `
            <div class="activity-item">
                <span class="activity-dot"></span>
                <div class="activity-text">
                    <strong>${action} · ${entity}</strong>
                    <small>${date}</small>
                </div>
            </div>
        `;
    }).join("");
}

/* =========================================
   SAFE HTML
========================================= */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* =========================================
   DASHBOARD REFRESH
========================================= */

async function refreshDashboard() {
    const button = document.getElementById("refreshDashboard");

    button.disabled = true;
    button.style.opacity = ".6";

    try {
        await Promise.all([
            loadStatistics(),
            loadRecentActivity()
        ]);

        showToast("Dashboard data refreshed successfully.");
    } catch (error) {
        console.error(error);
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

    const { error } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", currentAdmin.id)
        .maybeSingle();

    if (error) {
        status.textContent = "Connection Issue";
        status.style.color = "#D84C4C";
        return;
    }

    status.textContent = "Connected";
    status.style.color = "#23865B";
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

        showDashboard();

        await Promise.all([
            loadStatistics(),
            loadRecentActivity(),
            checkDatabaseStatus()
        ]);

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
            <button onclick="location.reload()" style="padding:11px 20px;border:0;border-radius:8px;background:#0A3B42;color:white;cursor:pointer">
                Try Again
            </button>
        `;
    }
}

initializeDashboard();