
/* =========================================================
   CARZAWY ADMIN — SUBSCRIPTIONS MANAGEMENT
   Plans • Subscriptions • Bilingual Dynamic Features
========================================================= */

const supabase = window.supabaseClient;
const PAGE_SIZE = 10;

const state = {
    initialized: false,
    activeTab: "subscriptions",
    subscriptionsPage: 1,
    subscriptionsTotal: 0,
    subscriptionsRequest: 0,
    subscriptions: [],
    plans: [],
    editingPlanId: null,
    featureRows: [],
    activePlanType: "individual"
};

const $ = (id) => document.getElementById(id);

const elements = {
    total: $("subscriptionsTotalCount"),
    active: $("subscriptionsActiveCount"),
    pending: $("subscriptionsPendingCount"),
    plansCount: $("subscriptionsPlansCount"),

    statusActive: $("subscriptionStatusActive"),
    statusPending: $("subscriptionStatusPending"),
    statusExpired: $("subscriptionStatusExpired"),
    statusSuspended: $("subscriptionStatusSuspended"),
    statusCancelled: $("subscriptionStatusCancelled"),

    subscriptionsTab: document.querySelector('[data-subscription-tab="subscriptions"]'),
    plansTab: document.querySelector('[data-subscription-tab="plans"]'),

    subscriptionsContent: $("subscriptionsTabContent"),
    plansContent: $("plansTabContent"),

    search: $("subscriptionSearch"),
    statusFilter: $("subscriptionStatusFilter"),
    planFilter: $("subscriptionPlanFilter"),
    dateFilter: $("subscriptionDateFilter"),
    clearFilters: $("clearSubscriptionFilters"),

    subscriptionsBody: $("subscriptionsTableBody"),
    subscriptionsEmpty: $("subscriptionsEmpty"),
    subscriptionsTabCount: $("subscriptionsTabCount"),
    paginationInfo: $("subscriptionsPaginationInfo"),
    previousPage: $("subscriptionsPreviousPage"),
    nextPage: $("subscriptionsNextPage"),
    currentPage: $("subscriptionsCurrentPage"),
    refresh: $("refreshSubscriptions"),

    individualPlansGrid: $("individualPlansGrid"),
    dealershipPlansGrid: $("dealershipPlansGrid"),
    individualPlansCount: $("individualPlansCount"),
    dealershipPlansCount: $("dealershipPlansCount"),

    addIndividualPlan: $("addIndividualPlan"),
    addDealershipPlan: $("addDealershipPlan"),

    detailsModal: $("subscriptionDetailsModal"),
    closeDetails: $("closeSubscriptionDetails"),
    detailsContent: $("subscriptionDetailsContent"),
    detailsActions: $("subscriptionDetailsActions"),
    dismissDetails: $("dismissSubscriptionDetails"),

    planModal: $("subscriptionPlanModal"),
    planModalTitle: $("subscriptionPlanModalTitle"),
    closePlanModal: $("closeSubscriptionPlanModal"),
    planForm: $("subscriptionPlanForm"),
    planId: $("subscriptionPlanId"),
    planCode: $("planCode"),
    planName: $("planName"),
    planNameAr: $("planNameAr"),
    planPrice: $("planPrice"),
    planCurrency: $("planCurrency"),
    planDuration: $("planDuration"),
    planIndividualLimit: $("planIndividualLimit"),
    planDealershipLimit: $("planDealershipLimit"),
    planSortOrder: $("planSortOrder"),
    planDescription: $("planDescription"),
    planFeaturesEditor: $("planFeaturesEditor"),
    planIsActive: $("planIsActive"),
    planTargetAccountType: $("planTargetAccountType"),
    planError: $("subscriptionPlanFormError"),
    savePlan: $("saveSubscriptionPlan"),
    cancelPlan: $("cancelSubscriptionPlan")
};

let searchTimeout = null;

/* =========================================================
   HELPERS
========================================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatMoney(value, currency = "EGP") {
    const amount = Number(value || 0);

    try {
        return new Intl.NumberFormat("en-EG", {
            style: "currency",
            currency: String(currency || "EGP").trim(),
            maximumFractionDigits: 2
        }).format(amount);
    } catch {
        return `${amount.toLocaleString("en-EG")} ${currency || "EGP"}`;
    }
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(date);
}

function formatDateTime(value) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(date);
}

function formatStatus(status) {
    const labels = {
        active: "Active",
        pending: "Pending",
        expired: "Expired",
        cancelled: "Cancelled",
        suspended: "Suspended"
    };

    return labels[status] || status || "Unknown";
}

function showToast(message, type = "success") {
    const toast = $("adminToast");

    if (!toast) {
        console[type === "error" ? "error" : "log"](message);
        return;
    }

    toast.textContent = message;
    toast.className = `admin-toast ${type} show`;

    clearTimeout(showToast.timeout);

    showToast.timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}

function setButtonLoading(button, loading, loadingText = "Saving...") {
    if (!button) return;

    if (loading) {
        if (!button.dataset.originalText) {
            button.dataset.originalText = button.textContent;
        }

        button.disabled = true;
        button.textContent = loadingText;
    } else {
        button.disabled = false;

        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
            delete button.dataset.originalText;
        }
    }
}

function getErrorMessage(error) {
    return error?.message || "Something went wrong. Please try again.";
}

function setFormError(message = "") {
    if (!elements.planError) return;

    elements.planError.textContent = message;
    elements.planError.hidden = !message;
    elements.planError.style.display = message ? "block" : "none";
}

function showModal(modal) {
    if (!modal) return;

    modal.hidden = false;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    modal.style.display = "flex";

    document.body.classList.add("payment-modal-open");
}

function hideModal(modal) {
    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    modal.style.display = "none";
    modal.hidden = true;

    if (
        !elements.detailsModal?.classList.contains("active") &&
        !elements.planModal?.classList.contains("active")
    ) {
        document.body.classList.remove("payment-modal-open");
    }
}

function refreshIcons() {
    if (window.lucide?.createIcons) {
        window.lucide.createIcons();
    }
}

function createFeatureId() {
    if (window.crypto?.randomUUID) {
        return window.crypto.randomUUID();
    }

    return `feature-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function slugify(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 40);
}

/* =========================================================
   FEATURE DATA NORMALIZATION

   New format:
   [
       {
           id: "priority_support",
           en: "Priority Support",
           ar: "دعم بأولوية",
           visible: true
       }
   ]

   Legacy object format is supported for editing old plans.
========================================================= */

function normalizeFeatures(features) {
    if (Array.isArray(features)) {
        return features.map((feature) => ({
            id: String(feature.id || slugify(feature.en) || createFeatureId()),
            en: String(feature.en || ""),
            ar: String(feature.ar || ""),
            visible: feature.visible !== false
        }));
    }

    if (features && typeof features === "object") {
        return Object.entries(features).map(([key, value]) => {
            const label = key.replace(/_/g, " ");

            return {
                id: slugify(key) || createFeatureId(),
                en: label,
                ar: label,
                visible: true,
                legacyValue: value
            };
        });
    }

    return [];
}

/* =========================================================
   DYNAMIC FEATURE EDITOR
========================================================= */

function initializeFeatureEditor() {
    const editor = elements.planFeaturesEditor;
    if (!editor) return;

    editor.innerHTML = `
        <div class="plan-feature-list" id="planFeatureList"></div>

        <button
            type="button"
            class="plan-feature-add-button"
            id="addPlanFeature"
        >
            <i data-lucide="plus"></i>
            <span>Add Feature</span>
        </button>
    `;

    $("addPlanFeature")?.addEventListener("click", addFeatureRow);

    // Keep the editor scrollable even if the CSS is not updated yet.
    const modalContent = elements.planModal?.querySelector(
        ".modal-content, .payment-modal-content, .admin-modal-content"
    );

    if (modalContent) {
        modalContent.style.maxHeight = "90vh";
        modalContent.style.overflowY = "auto";
        modalContent.style.overscrollBehavior = "contain";
    }

    editor.style.minWidth = "0";

    refreshIcons();
}

function renderFeatureRows(features = []) {
    state.featureRows = normalizeFeatures(features);
    renderFeatureEditor();
}


function renderFeatureEditor() {
    const container = $("planFeatureList");
    if (!container) return;

    if (!state.featureRows.length) {
        container.innerHTML = `
            <div class="plan-features-empty">
                <div class="features-empty-icon">
                    <i data-lucide="layers-3"></i>
                </div>
                <strong>No features added yet</strong>
                <span>Start building your plan by adding its first feature.</span>
            </div>
        `;

        refreshIcons();
        return;
    }

    container.innerHTML = state.featureRows.map((feature, index) => `
        <article class="plan-feature-row" data-feature-row="${escapeHTML(feature.id)}">

            <div class="plan-feature-row-top">
                <div class="plan-feature-identity">
                    <span class="plan-feature-number">${String(index + 1).padStart(2, "0")}</span>
                    <div>
                        <strong>Plan Feature</strong>
                        <small>Feature details and translations</small>
                    </div>
                </div>

                <div class="plan-feature-controls">
                    <label class="feature-visibility-control" title="Show or hide this feature">
                        <input
                            type="checkbox"
                            data-feature-visible="${escapeHTML(feature.id)}"
                            ${feature.visible ? "checked" : ""}
                        >
                        <span class="feature-visibility-switch"></span>
                        <span class="feature-visibility-label">
                            ${feature.visible ? "Visible" : "Hidden"}
                        </span>
                    </label>

                    <button
                        type="button"
                        class="remove-plan-feature"
                        data-remove-feature="${escapeHTML(feature.id)}"
                        aria-label="Delete feature"
                        title="Delete feature"
                    >
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>

            <div class="plan-feature-inputs">

                <div class="plan-feature-field">
                    <label>
                        <span>English Name</span>
                        <span class="feature-language-tag">EN</span>
                    </label>

                    <input
                        type="text"
                        data-feature-en="${escapeHTML(feature.id)}"
                        value="${escapeHTML(feature.en)}"
                        placeholder="e.g. Priority Support"
                        maxlength="120"
                        autocomplete="off"
                    >
                </div>

                <div class="plan-feature-field" dir="rtl">
                    <label>
                        <span>اسم الميزة بالعربي</span>
                        <span class="feature-language-tag">AR</span>
                    </label>

                    <input
                        type="text"
                        data-feature-ar="${escapeHTML(feature.id)}"
                        value="${escapeHTML(feature.ar)}"
                        placeholder="مثال: دعم بأولوية"
                        maxlength="120"
                        dir="rtl"
                        autocomplete="off"
                    >
                </div>

            </div>
        </article>
    `).join("");

    container.querySelectorAll("[data-feature-en]").forEach((input) => {
        input.addEventListener("input", () => {
            const feature = state.featureRows.find(
                (item) => item.id === input.dataset.featureEn
            );

            if (feature) feature.en = input.value;
        });
    });

    container.querySelectorAll("[data-feature-ar]").forEach((input) => {
        input.addEventListener("input", () => {
            const feature = state.featureRows.find(
                (item) => item.id === input.dataset.featureAr
            );

            if (feature) feature.ar = input.value;
        });
    });

    container.querySelectorAll("[data-feature-visible]").forEach((input) => {
        input.addEventListener("change", () => {
            const feature = state.featureRows.find(
                (item) => item.id === input.dataset.featureVisible
            );

            if (feature) {
                feature.visible = input.checked;

                const label = input
                    .closest(".feature-visibility-control")
                    ?.querySelector(".feature-visibility-label");

                if (label) {
                    label.textContent = input.checked ? "Visible" : "Hidden";
                }
            }
        });
    });

    container.querySelectorAll("[data-remove-feature]").forEach((button) => {
        button.addEventListener("click", () => {
            const id = button.dataset.removeFeature;

            state.featureRows = state.featureRows.filter(
                (item) => item.id !== id
            );

            renderFeatureEditor();
        });
    });

    refreshIcons();
}

function addFeatureRow() {
    state.featureRows.push({
        id: createFeatureId(),
        en: "",
        ar: "",
        visible: true
    });

    renderFeatureEditor();

    const inputs = $("planFeatureList")?.querySelectorAll("[data-feature-en]");
    inputs?.[inputs.length - 1]?.focus();
}

function getFeaturesPayload() {
    const features = [];
    const usedIds = new Set();

    for (const feature of state.featureRows) {
        const en = String(feature.en || "").trim();
        const ar = String(feature.ar || "").trim();

        if (!en && !ar) {
            throw new Error("Please enter the feature name in English or Arabic.");
        }

        if (!en || !ar) {
            throw new Error("Please provide both English and Arabic translations for every feature.");
        }

        let id = slugify(feature.id);

        if (!id || usedIds.has(id)) {
            id = slugify(en) || createFeatureId();
        }

        let uniqueId = id;
        let counter = 2;

        while (usedIds.has(uniqueId)) {
            uniqueId = `${id}_${counter++}`;
        }

        usedIds.add(uniqueId);

        features.push({
            id: uniqueId,
            en,
            ar,
            visible: Boolean(feature.visible)
        });
    }

    return features;
}

/* =========================================================
   EVENTS
========================================================= */

function bindEvents() {
    elements.subscriptionsTab?.addEventListener("click", () => {
        switchTab("subscriptions");
    });

    elements.plansTab?.addEventListener("click", () => {
        switchTab("plans");
    });

    elements.refresh?.addEventListener("click", async () => {
        setButtonLoading(elements.refresh, true, "Refreshing...");

        try {
            await Promise.all([
                loadSubscriptions(),
                loadPlans(),
                loadSummary()
            ]);
        } finally {
            setButtonLoading(elements.refresh, false);
        }
    });

    elements.search?.addEventListener("input", () => {
        clearTimeout(searchTimeout);

        searchTimeout = setTimeout(() => {
            state.subscriptionsPage = 1;
            loadSubscriptions();
        }, 450);
    });

    [
        elements.statusFilter,
        elements.planFilter,
        elements.dateFilter
    ].forEach((filter) => {
        filter?.addEventListener("change", () => {
            state.subscriptionsPage = 1;
            loadSubscriptions();
        });
    });

    elements.clearFilters?.addEventListener("click", () => {
        if (elements.search) elements.search.value = "";
        if (elements.statusFilter) elements.statusFilter.value = "";
        if (elements.planFilter) elements.planFilter.value = "";
        if (elements.dateFilter) elements.dateFilter.value = "all";

        state.subscriptionsPage = 1;
        loadSubscriptions();
    });

    elements.previousPage?.addEventListener("click", () => {
        if (state.subscriptionsPage <= 1) return;

        state.subscriptionsPage--;
        loadSubscriptions();
    });

    elements.nextPage?.addEventListener("click", () => {
        const totalPages = Math.ceil(state.subscriptionsTotal / PAGE_SIZE);

        if (state.subscriptionsPage >= totalPages) return;

        state.subscriptionsPage++;
        loadSubscriptions();
    });

    elements.addIndividualPlan?.addEventListener("click", () => {
        openCreatePlan("individual");
    });

    elements.addDealershipPlan?.addEventListener("click", () => {
        openCreatePlan("dealership");
    });

    elements.closePlanModal?.addEventListener("click", closePlanModal);
    elements.cancelPlan?.addEventListener("click", closePlanModal);
    $("dismissSubscriptionPlan")?.addEventListener("click", closePlanModal);

    elements.planForm?.addEventListener("submit", savePlan);

    elements.closeDetails?.addEventListener("click", closeDetailsModal);
    elements.dismissDetails?.addEventListener("click", closeDetailsModal);

    document.addEventListener("keydown", handleEscape);
}

function handleEscape(event) {
    if (event.key !== "Escape") return;

    closeDetailsModal();
    closePlanModal();
}

function switchTab(tab) {
    state.activeTab = tab;

    const isSubscriptions = tab === "subscriptions";

    elements.subscriptionsContent?.classList.toggle("active", isSubscriptions);
    elements.plansContent?.classList.toggle("active", !isSubscriptions);

    elements.subscriptionsTab?.classList.toggle("active", isSubscriptions);
    elements.plansTab?.classList.toggle("active", !isSubscriptions);

    elements.subscriptionsTab?.setAttribute("aria-selected", String(isSubscriptions));
    elements.plansTab?.setAttribute("aria-selected", String(!isSubscriptions));

    if (!isSubscriptions && !state.plans.length) {
        loadPlans();
    }
}

/* =========================================================
   SUMMARY
========================================================= */

async function loadSummary() {
    try {
        const statuses = [
            "active",
            "pending",
            "expired",
            "suspended",
            "cancelled"
        ];

        const countRequests = statuses.map((status) =>
            supabase
                .from("subscriptions")
                .select("id", { count: "exact", head: true })
                .eq("status", status)
        );

        const [
            totalResult,
            plansResult,
            ...statusResults
        ] = await Promise.all([
            supabase
                .from("subscriptions")
                .select("id", { count: "exact", head: true }),

            supabase
                .from("subscription_plans")
                .select("id", { count: "exact", head: true })
                .eq("is_active", true),

            ...countRequests
        ]);

        if (totalResult.error) throw totalResult.error;
        if (plansResult.error) throw plansResult.error;

        statusResults.forEach((result) => {
            if (result.error) throw result.error;
        });

        const counts = {};

        statuses.forEach((status, index) => {
            counts[status] = statusResults[index].count ?? 0;
        });

        if (elements.total) elements.total.textContent = totalResult.count ?? 0;
        if (elements.active) elements.active.textContent = counts.active;
        if (elements.pending) elements.pending.textContent = counts.pending;
        if (elements.plansCount) elements.plansCount.textContent = plansResult.count ?? 0;

        if (elements.statusActive) elements.statusActive.textContent = counts.active;
        if (elements.statusPending) elements.statusPending.textContent = counts.pending;
        if (elements.statusExpired) elements.statusExpired.textContent = counts.expired;
        if (elements.statusSuspended) elements.statusSuspended.textContent = counts.suspended;
        if (elements.statusCancelled) elements.statusCancelled.textContent = counts.cancelled;

    } catch (error) {
        console.error("Subscription summary error:", error);
        showToast("Could not load subscription summary.", "error");
    }
}

/* =========================================================
   SUBSCRIPTIONS
========================================================= */

function getDateFilterStart(value) {
    if (!value || value === "all") return null;

    const now = new Date();
    const start = new Date(now);

    if (value === "today") {
        start.setHours(0, 0, 0, 0);
    } else if (value === "7days") {
        start.setDate(start.getDate() - 7);
    } else if (value === "30days") {
        start.setDate(start.getDate() - 30);
    } else if (value === "month") {
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
    } else {
        return null;
    }

    return start.toISOString();
}

async function getSearchUserIds(search) {
    const { data, error } = await supabase
        .from("profiles")
        .select("id")
        .ilike("full_name", `%${search}%`)
        .limit(100);

    if (error) throw error;

    return (data || []).map((profile) => profile.id);
}

async function loadSubscriptions() {
    const requestId = ++state.subscriptionsRequest;

    if (elements.subscriptionsBody) {
        elements.subscriptionsBody.innerHTML = `
            <tr>
                <td colspan="8" class="table-loading">Loading subscriptions...</td>
            </tr>
        `;
    }

    if (elements.subscriptionsEmpty) {
        elements.subscriptionsEmpty.hidden = true;
    }

    try {
        let query = supabase
            .from("subscriptions")
            .select(`
                id,
                user_id,
                plan_id,
                status,
                starts_at,
                ends_at,
                auto_renew,
                created_at,
                profiles!subscriptions_user_id_fkey (
                    id,
                    full_name,
                    phone,
                    avatar_url
                ),
                subscription_plans!subscriptions_plan_id_fkey (
                    id,
                    code,
                    name,
                    name_ar,
                    price,
                    currency_code,
                    target_account_type
                )
            `, { count: "exact" });

        const status = elements.statusFilter?.value;
        const planId = elements.planFilter?.value;
        const dateFilter = elements.dateFilter?.value;
        const search = elements.search?.value.trim();

        if (status) query = query.eq("status", status);
        if (planId) query = query.eq("plan_id", planId);

        const dateStart = getDateFilterStart(dateFilter);
        if (dateStart) query = query.gte("created_at", dateStart);

        if (search) {
            const isUUID =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(search);

            if (isUUID) {
                query = query.or(`id.eq.${search},user_id.eq.${search}`);
            } else {
                const userIds = await getSearchUserIds(search);

                if (requestId !== state.subscriptionsRequest) return;

                if (!userIds.length) {
                    state.subscriptionsTotal = 0;
                    state.subscriptions = [];
                    renderSubscriptions();
                    return;
                }

                query = query.in("user_id", userIds);
            }
        }

        const from = (state.subscriptionsPage - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        const { data, count, error } = await query
            .order("created_at", { ascending: false })
            .range(from, to);

        if (error) throw error;
        if (requestId !== state.subscriptionsRequest) return;

        state.subscriptions = data || [];
        state.subscriptionsTotal = count ?? 0;

        renderSubscriptions();

    } catch (error) {
        if (requestId !== state.subscriptionsRequest) return;

        console.error("Load subscriptions error:", error);

        if (elements.subscriptionsBody) {
            elements.subscriptionsBody.innerHTML = `
                <tr>
                    <td colspan="8" class="table-error">
                        Could not load subscriptions.
                    </td>
                </tr>
            `;
        }

        showToast(getErrorMessage(error), "error");
    }
}

function renderSubscriptions() {
    const body = elements.subscriptionsBody;
    if (!body) return;

    if (elements.subscriptionsTabCount) {
        elements.subscriptionsTabCount.textContent =
            `${state.subscriptionsTotal} subscriptions`;
    }

    const totalPages = Math.max(
        1,
        Math.ceil(state.subscriptionsTotal / PAGE_SIZE)
    );

    if (elements.paginationInfo) {
        const start = state.subscriptionsTotal
            ? (state.subscriptionsPage - 1) * PAGE_SIZE + 1
            : 0;

        const end = Math.min(
            state.subscriptionsPage * PAGE_SIZE,
            state.subscriptionsTotal
        );

        elements.paginationInfo.textContent =
            `Showing ${start}-${end} of ${state.subscriptionsTotal}`;
    }

    if (elements.currentPage) {
        elements.currentPage.textContent =
            `${state.subscriptionsPage} / ${totalPages}`;
    }

    if (elements.previousPage) {
        elements.previousPage.disabled = state.subscriptionsPage <= 1;
    }

    if (elements.nextPage) {
        elements.nextPage.disabled = state.subscriptionsPage >= totalPages;
    }

    if (!state.subscriptions.length) {
        body.innerHTML = "";

        if (elements.subscriptionsEmpty) {
            elements.subscriptionsEmpty.hidden = false;
        }

        return;
    }

    if (elements.subscriptionsEmpty) {
        elements.subscriptionsEmpty.hidden = true;
    }

    body.innerHTML = state.subscriptions.map((subscription) => {
        const profile = subscription.profiles || {};
        const plan = subscription.subscription_plans || {};

        const name = profile.full_name || "Unknown User";
        const planName = plan.name || "Unknown Plan";
        const status = subscription.status || "unknown";
        const accountType = plan.target_account_type || "—";

        return `
            <tr>
                <td>
                    <div class="subscription-customer">
                        <strong>${escapeHTML(name)}</strong>
                        <small>${escapeHTML(profile.phone || "No phone")}</small>
                    </div>
                </td>

                <td>${escapeHTML(accountType)}</td>

                <td>
                    <div class="subscription-plan-cell">
                        <strong>${escapeHTML(planName)}</strong>
                        <small>${escapeHTML(plan.code || "—")}</small>
                    </div>
                </td>

                <td>
                    <span class="subscription-status status-${escapeHTML(status)}">
                        ${escapeHTML(formatStatus(status))}
                    </span>
                </td>

                <td>${formatDate(subscription.starts_at)}</td>
                <td>${formatDate(subscription.ends_at)}</td>

                <td>${subscription.auto_renew ? "Enabled" : "Disabled"}</td>

                <td>
                    <button
                        type="button"
                        class="transaction-view-button"
                        data-view-subscription="${escapeHTML(subscription.id)}"
                    >
                        View
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    body.querySelectorAll("[data-view-subscription]").forEach((button) => {
        button.addEventListener("click", () => {
            openSubscriptionDetails(button.dataset.viewSubscription);
        });
    });
}

/* =========================================================
   SUBSCRIPTION DETAILS
========================================================= */

function openSubscriptionDetails(id) {
    const subscription = state.subscriptions.find(
        (item) => item.id === id
    );

    if (!subscription) return;

    const profile = subscription.profiles || {};
    const plan = subscription.subscription_plans || {};

    if (elements.detailsContent) {
        elements.detailsContent.innerHTML = `
            <div class="payment-detail-list">
                <div class="payment-detail-row">
                    <span>Subscription ID</span>
                    <strong>${escapeHTML(subscription.id)}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Customer</span>
                    <strong>${escapeHTML(profile.full_name || "Unknown User")}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Phone</span>
                    <strong>${escapeHTML(profile.phone || "—")}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Plan</span>
                    <strong>${escapeHTML(plan.name || "Unknown Plan")}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Account Type</span>
                    <strong>${escapeHTML(plan.target_account_type || "—")}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Plan Price</span>
                    <strong>${formatMoney(plan.price, plan.currency_code)}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Status</span>
                    <strong>${escapeHTML(formatStatus(subscription.status))}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Start Date</span>
                    <strong>${formatDateTime(subscription.starts_at)}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>End Date</span>
                    <strong>${formatDateTime(subscription.ends_at)}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Auto Renew</span>
                    <strong>${subscription.auto_renew ? "Enabled" : "Disabled"}</strong>
                </div>

                <div class="payment-detail-row">
                    <span>Created At</span>
                    <strong>${formatDateTime(subscription.created_at)}</strong>
                </div>
            </div>
        `;
    }

    if (elements.detailsActions) {
        elements.detailsActions.innerHTML = `
            <p class="form-hint">
                Subscription status changes are currently disabled to protect
                subscription history and prevent unsafe account changes.
            </p>
        `;
    }

    showModal(elements.detailsModal);
}

function closeDetailsModal() {
    hideModal(elements.detailsModal);
}

/* =========================================================
   LOAD PLANS
========================================================= */

async function loadPlans() {
    if (elements.individualPlansGrid) {
        elements.individualPlansGrid.innerHTML =
            `<div class="table-loading">Loading plans...</div>`;
    }

    if (elements.dealershipPlansGrid) {
        elements.dealershipPlansGrid.innerHTML =
            `<div class="table-loading">Loading plans...</div>`;
    }

    try {
        const { data, error } = await supabase
            .from("subscription_plans")
            .select(`
                id,
                code,
                name,
                name_ar,
                description,
                price,
                currency_code,
                duration_days,
                individual_listing_limit,
                dealership_listing_limit,
                features,
                is_active,
                sort_order,
                created_at,
                target_account_type
            `)
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: false });

        if (error) throw error;

        state.plans = data || [];

        renderPlans();
        updatePlanFilter();

    } catch (error) {
        console.error("Load plans error:", error);

        const errorHTML = `
            <div class="table-error">
                Could not load subscription plans.
            </div>
        `;

        if (elements.individualPlansGrid) {
            elements.individualPlansGrid.innerHTML = errorHTML;
        }

        if (elements.dealershipPlansGrid) {
            elements.dealershipPlansGrid.innerHTML = errorHTML;
        }

        showToast(getErrorMessage(error), "error");
    }
}

/* =========================================================
   PLAN CARDS
========================================================= */


function renderPlanCard(plan) {
    const type = plan.target_account_type || "individual";
    const isDealership = type === "dealership";

    const limit = isDealership
        ? plan.dealership_listing_limit
        : plan.individual_listing_limit;

    const features = normalizeFeatures(plan.features);
    const visibleFeatures = features.filter(feature => feature.visible);
    const hiddenCount = features.length - visibleFeatures.length;

    const featureHTML = visibleFeatures.length
        ? visibleFeatures.map(feature => `
            <li class="plan-card-feature">
                <span class="plan-feature-check">
                    <i data-lucide="check"></i>
                </span>
                <span>${escapeHTML(feature.en)}</span>
            </li>
        `).join("")
        : `
            <li class="plan-card-no-features">
                No visible features added
            </li>
        `;

    const listingLimit = limit == null
        ? "Unlimited"
        : Number(limit).toLocaleString("en-EG");

    const duration = Number(plan.duration_days) || 0;

    return `
        <article class="subscription-plan-card ${plan.is_active ? "" : "is-inactive"}">

            <div class="plan-card-accent"></div>

            <!-- HEADER -->
            <div class="plan-card-header">

                <div class="plan-card-title-group">

                    <div class="plan-card-type-icon ${isDealership ? "dealership" : "individual"}">
                        <i data-lucide="${isDealership ? "building-2" : "user-round"}"></i>
                    </div>

                    <div class="plan-card-title">
                        <h3>${escapeHTML(plan.name || "Untitled Plan")}</h3>

                        <span class="plan-card-arabic-name" dir="rtl">
                            ${escapeHTML(plan.name_ar || "")}
                        </span>
                    </div>

                </div>

                <span class="plan-card-status ${plan.is_active ? "active" : "inactive"}">
                    <span class="plan-status-dot"></span>
                    ${plan.is_active ? "Active" : "Inactive"}
                </span>

            </div>

            <!-- ACCOUNT TYPE -->
            <div class="plan-card-meta">
                <span class="plan-account-type ${isDealership ? "dealership" : "individual"}">
                    <i data-lucide="${isDealership ? "building-2" : "user"}"></i>
                    ${isDealership ? "Dealership Plan" : "Individual Plan"}
                </span>

                <span class="plan-card-code">
                    ${escapeHTML(plan.code || "—")}
                </span>
            </div>

            <!-- PRICE -->
            <div class="plan-card-pricing">

                <div class="plan-price-label">Subscription Price</div>

                <div class="plan-price-value">
                    <strong>${formatMoney(plan.price, plan.currency_code)}</strong>
                </div>

                <div class="plan-price-duration">
                    <i data-lucide="calendar-days"></i>
                    <span>${duration} days subscription</span>
                </div>

            </div>

            <!-- PLAN STATISTICS -->
            <div class="plan-card-stats">

                <div class="plan-card-stat">
                    <div class="plan-stat-icon">
                        <i data-lucide="car-front"></i>
                    </div>

                    <div class="plan-stat-content">
                        <span>Listing Limit</span>
                        <strong>${escapeHTML(listingLimit)}</strong>
                    </div>
                </div>

                <div class="plan-card-stat">
                    <div class="plan-stat-icon">
                        <i data-lucide="list-checks"></i>
                    </div>

                    <div class="plan-stat-content">
                        <span>Visible Features</span>
                        <strong>${visibleFeatures.length}</strong>
                    </div>
                </div>

            </div>

            <!-- FEATURES -->
            <div class="plan-card-features-section">

                <div class="plan-card-section-heading">
                    <strong>Plan Features</strong>
                    <span>${features.length} total</span>
                </div>

                <ul class="plan-card-features">
                    ${featureHTML}
                </ul>

                ${hiddenCount ? `
                    <div class="plan-hidden-features-note">
                        <i data-lucide="eye-off"></i>
                        ${hiddenCount} hidden ${hiddenCount === 1 ? "feature" : "features"}
                    </div>
                ` : ""}

            </div>

            <!-- ACTIONS -->
            <div class="plan-card-actions">

                <button
                    type="button"
                    class="plan-action-edit"
                    data-edit-plan="${escapeHTML(plan.id)}"
                >
                    <i data-lucide="pencil"></i>
                    <span>Edit Plan</span>
                </button>

                <button
                    type="button"
                    class="plan-action-toggle ${plan.is_active ? "deactivate" : "activate"}"
                    data-toggle-plan="${escapeHTML(plan.id)}"
                    title="${plan.is_active ? "Deactivate plan" : "Activate plan"}"
                >
                    <i data-lucide="${plan.is_active ? "pause-circle" : "play-circle"}"></i>
                    <span>${plan.is_active ? "Deactivate" : "Activate"}</span>
                </button>

                <button
                    type="button"
                    class="plan-action-delete"
                    data-delete-plan="${escapeHTML(plan.id)}"
                    title="Delete plan"
                >
                    <i data-lucide="trash-2"></i>
                </button>

            </div>

        </article>
    `;
}

function renderPlans() {
    const individualPlans = state.plans.filter(
        (plan) => plan.target_account_type === "individual"
    );

    const dealershipPlans = state.plans.filter(
        (plan) => plan.target_account_type === "dealership"
    );

    if (elements.individualPlansCount) {
        elements.individualPlansCount.textContent =
            `${individualPlans.length} Plans`;
    }

    if (elements.dealershipPlansCount) {
        elements.dealershipPlansCount.textContent =
            `${dealershipPlans.length} Plans`;
    }

    if (elements.individualPlansGrid) {
        elements.individualPlansGrid.innerHTML = individualPlans.length
            ? individualPlans.map(renderPlanCard).join("")
            : `<div class="plan-features-empty">No Individual plans found.</div>`;
    }

    if (elements.dealershipPlansGrid) {
        elements.dealershipPlansGrid.innerHTML = dealershipPlans.length
            ? dealershipPlans.map(renderPlanCard).join("")
            : `<div class="plan-features-empty">No Dealership plans found.</div>`;
    }

    document.querySelectorAll("[data-edit-plan]").forEach((button) => {
        button.addEventListener("click", () => {
            openEditPlan(button.dataset.editPlan);
        });
    });

    document.querySelectorAll("[data-toggle-plan]").forEach((button) => {
        button.addEventListener("click", () => {
            togglePlan(button.dataset.togglePlan);
        });
    });

    document.querySelectorAll("[data-delete-plan]").forEach((button) => {
        button.addEventListener("click", () => {
            deletePlan(button.dataset.deletePlan);
        });
    });

    refreshIcons();
}

function updatePlanFilter() {
    const select = elements.planFilter;
    if (!select) return;

    const currentValue = select.value;

    select.innerHTML = `
        <option value="">All Plans</option>
        ${state.plans.map((plan) => `
            <option value="${escapeHTML(plan.id)}">
                ${escapeHTML(plan.name)}
            </option>
        `).join("")}
    `;

    select.value = currentValue;
}

/* =========================================================
   PLAN MODAL — CLEANUP
========================================================= */

function hideUnusedPlanFields() {
    // These fields are intentionally not part of the plan editor UI.
    [
        elements.planCode,
        elements.planDescription,
        elements.planTargetAccountType
    ].forEach((field) => {
        if (!field) return;

        const wrapper = field.closest(".form-field, .form-group");

        if (wrapper) {
            wrapper.style.display = "none";
        } else {
            field.style.display = "none";
        }
    });

    if (elements.planCode) {
        elements.planCode.required = false;
        elements.planCode.disabled = true;
    }

    if (elements.planDescription) {
        elements.planDescription.required = false;
        elements.planDescription.disabled = true;
    }

    if (elements.planTargetAccountType) {
        elements.planTargetAccountType.disabled = true;
    }
}

function resetPlanForm() {
    elements.planForm?.reset();

    if (elements.planId) {
        elements.planId.value = "";
    }

    state.editingPlanId = null;
    state.activePlanType = "individual";
    state.featureRows = [];

    if (elements.planCurrency) {
        elements.planCurrency.value = "EGP";
    }

    if (elements.planIsActive) {
        elements.planIsActive.checked = true;
    }

    if (elements.planSortOrder) {
        elements.planSortOrder.value = "0";
    }

    if (elements.planCode) {
        elements.planCode.value = "";
        elements.planCode.disabled = true;
    }

    if (elements.planDescription) {
        elements.planDescription.disabled = true;
    }

    if (elements.planTargetAccountType) {
        elements.planTargetAccountType.disabled = true;
    }

    if (elements.savePlan) {
        elements.savePlan.textContent = "Confirm";
    }

    if (elements.planModalTitle) {
        elements.planModalTitle.textContent = "Add Subscription Plan";
    }

    renderFeatureRows([]);
    updateListingLimitVisibility();
    hideUnusedPlanFields();
    setFormError("");
}

function updateListingLimitVisibility() {
    const type = state.activePlanType;

    const individualField = elements.planIndividualLimit;
    const dealershipField = elements.planDealershipLimit;

    if (individualField) {
        const wrapper = individualField.closest(".form-field, .form-group");

        if (wrapper) {
            wrapper.style.display = type === "individual" ? "" : "none";
        }

        individualField.disabled = type !== "individual";
    }

    if (dealershipField) {
        const wrapper = dealershipField.closest(".form-field, .form-group");

        if (wrapper) {
            wrapper.style.display = type === "dealership" ? "" : "none";
        }

        dealershipField.disabled = type !== "dealership";
    }
}

/* =========================================================
   CREATE PLAN
========================================================= */

function generatePlanCode(type, name) {
    const slug = slugify(name) || "plan";

    const suffix = window.crypto?.randomUUID
        ? window.crypto.randomUUID().replace(/-/g, "").slice(0, 8)
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

    return `${type}_${slug}_${suffix}`.toLowerCase();
}

function openCreatePlan(type) {
    if (!["individual", "dealership"].includes(type)) return;

    resetPlanForm();

    state.activePlanType = type;

    if (elements.planModalTitle) {
        elements.planModalTitle.textContent =
            type === "individual"
                ? "Add Individual Plan"
                : "Add Dealership Plan";
    }

    if (elements.savePlan) {
        elements.savePlan.textContent = "Confirm";
    }

    updateListingLimitVisibility();
    showModal(elements.planModal);
}

/* =========================================================
   EDIT PLAN
========================================================= */

function openEditPlan(id) {
    const plan = state.plans.find((item) => item.id === id);
    if (!plan) return;

    resetPlanForm();

    state.editingPlanId = plan.id;

    if (elements.planModalTitle) {
        elements.planModalTitle.textContent = "Edit Subscription Plan";
    }

    if (elements.savePlan) {
        elements.savePlan.textContent = "Confirm";
    }

    if (elements.planId) elements.planId.value = plan.id;
    if (elements.planName) elements.planName.value = plan.name || "";
    if (elements.planNameAr) elements.planNameAr.value = plan.name_ar || "";
    if (elements.planPrice) elements.planPrice.value = plan.price ?? 0;
    if (elements.planCurrency) elements.planCurrency.value = plan.currency_code || "EGP";
    if (elements.planDuration) elements.planDuration.value = plan.duration_days ?? 30;

    if (elements.planIndividualLimit) {
        elements.planIndividualLimit.value =
            plan.individual_listing_limit ?? "";
    }

    if (elements.planDealershipLimit) {
        elements.planDealershipLimit.value =
            plan.dealership_listing_limit ?? "";
    }

    if (elements.planSortOrder) {
        elements.planSortOrder.value = plan.sort_order ?? 0;
    }

    if (elements.planIsActive) {
        elements.planIsActive.checked = Boolean(plan.is_active);
    }

    state.activePlanType = plan.target_account_type || "individual";

    renderFeatureRows(plan.features || []);
    updateListingLimitVisibility();
    hideUnusedPlanFields();

    showModal(elements.planModal);
}

function closePlanModal() {
    hideModal(elements.planModal);
    resetPlanForm();
}

/* =========================================================
   VALIDATE & BUILD PLAN PAYLOAD
========================================================= */

function getPlanFormData() {
    const name = elements.planName?.value.trim();
    const nameAr = elements.planNameAr?.value.trim();
    const priceValue = elements.planPrice?.value.trim();
    const durationValue = elements.planDuration?.value.trim();

    const price = Number(priceValue);
    const duration = Number(durationValue);

    if (!name) {
        throw new Error("Plan name in English is required.");
    }

    if (!nameAr) {
        throw new Error("Plan name in Arabic is required.");
    }

    if (
        priceValue === "" ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        throw new Error("Enter a valid plan price.");
    }

    if (
        durationValue === "" ||
        !Number.isInteger(duration) ||
        duration < 1
    ) {
        throw new Error("Duration must be at least one day.");
    }

    const sortOrder = Number(elements.planSortOrder?.value || 0);

    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
        throw new Error("Sort order must be a valid non-negative whole number.");
    }

    const features = getFeaturesPayload();

    const payload = {
        name,
        name_ar: nameAr,
        price,
        currency_code: elements.planCurrency?.value.trim() || "EGP",
        duration_days: duration,
        features,
        is_active: Boolean(elements.planIsActive?.checked),
        sort_order: sortOrder
    };

    if (state.activePlanType === "individual") {
        const value = elements.planIndividualLimit?.value.trim();

        if (value !== "") {
            const limit = Number(value);

            if (!Number.isInteger(limit) || limit < 0) {
                throw new Error("Individual listing limit must be zero or greater.");
            }

            payload.individual_listing_limit = limit;
        } else if (!state.editingPlanId) {
            payload.individual_listing_limit = null;
        }
    } else if (state.activePlanType === "dealership") {
        const value = elements.planDealershipLimit?.value.trim();

        if (value !== "") {
            const limit = Number(value);

            if (!Number.isInteger(limit) || limit < 0) {
                throw new Error("Dealership listing limit must be zero or greater.");
            }

            payload.dealership_listing_limit = limit;
        } else if (!state.editingPlanId) {
            payload.dealership_listing_limit = null;
        }
    }

    return payload;
}

/* =========================================================
   SAVE PLAN — INSERT OR UPDATE
========================================================= */

async function savePlan(event) {
    event.preventDefault();

    if (!elements.savePlan) return;

    setFormError("");

    let payload;

    try {
        payload = getPlanFormData();
    } catch (error) {
        setFormError(error.message);
        return;
    }

    const isEditing = Boolean(state.editingPlanId);
    const planId = state.editingPlanId;

    if (!isEditing) {
        payload.target_account_type = state.activePlanType;
        payload.code = generatePlanCode(state.activePlanType, payload.name);
    }

    setButtonLoading(elements.savePlan, true, "Saving...");

    try {
        let result;

        if (isEditing) {
            result = await supabase
                .from("subscription_plans")
                .update(payload)
                .eq("id", planId)
                .select("id")
                .single();
        } else {
            result = await supabase
                .from("subscription_plans")
                .insert(payload)
                .select("id")
                .single();
        }

        if (result.error) throw result.error;

        if (!result.data) {
            throw new Error(
                isEditing
                    ? "The plan was not updated."
                    : "The plan was not created."
            );
        }

        closePlanModal();

        await Promise.all([
            loadPlans(),
            loadSummary()
        ]);

        showToast(
            isEditing
                ? "Subscription plan updated successfully."
                : "Subscription plan created successfully."
        );

    } catch (error) {
        console.error("Save plan error:", error);
        setFormError(getErrorMessage(error));
    } finally {
        setButtonLoading(elements.savePlan, false);
    }
}

/* =========================================================
   ACTIVATE / DEACTIVATE PLAN
========================================================= */

async function togglePlan(id) {
    const plan = state.plans.find((item) => item.id === id);
    if (!plan) return;

    const nextState = !plan.is_active;

    const confirmed = window.confirm(
        nextState
            ? `Activate "${plan.name}"?`
            : `Deactivate "${plan.name}"? Existing subscriptions will not be deleted.`
    );

    if (!confirmed) return;

    try {
        const { data, error } = await supabase
            .from("subscription_plans")
            .update({ is_active: nextState })
            .eq("id", id)
            .select("id")
            .single();

        if (error) throw error;
        if (!data) throw new Error("The plan status was not updated.");

        await Promise.all([
            loadPlans(),
            loadSummary()
        ]);

        showToast(
            nextState
                ? "Plan activated successfully."
                : "Plan deactivated successfully."
        );

    } catch (error) {
        console.error("Toggle plan error:", error);
        showToast(getErrorMessage(error), "error");
    }
}

/* =========================================================
   DELETE PLAN
   Plans linked to subscriptions cannot be deleted.
========================================================= */

async function deletePlan(id) {
    const plan = state.plans.find((item) => item.id === id);
    if (!plan) return;

    const confirmed = window.confirm(
        `Permanently remove "${plan.name}"?\n\nThis action cannot be undone. Plans linked to subscriptions cannot be deleted.`
    );

    if (!confirmed) return;

    try {
        const { count, error: countError } = await supabase
            .from("subscriptions")
            .select("id", { count: "exact", head: true })
            .eq("plan_id", id);

        if (countError) throw countError;

        if ((count ?? 0) > 0) {
            throw new Error(
                `This plan has ${count} subscription record(s). It cannot be deleted. Deactivate it instead to preserve subscription history.`
            );
        }

        const { data, error } = await supabase
            .from("subscription_plans")
            .delete()
            .eq("id", id)
            .select("id")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            throw new Error(
                "The plan was not deleted. Check your admin permissions."
            );
        }

        await Promise.all([
            loadPlans(),
            loadSummary()
        ]);

        showToast("Subscription plan removed successfully.");

    } catch (error) {
        console.error("Delete plan error:", error);
        showToast(getErrorMessage(error), "error");
    }
}

/* =========================================================
   MODULE EXPORT
========================================================= */

export function init() {
    if (state.initialized) return;

    if (!supabase) {
        showToast("Supabase client is not available.", "error");
        return;
    }

    state.initialized = true;

    hideUnusedPlanFields();
    initializeFeatureEditor();
    bindEvents();

    Promise.all([
        loadSubscriptions(),
        loadPlans(),
        loadSummary()
    ]);
}