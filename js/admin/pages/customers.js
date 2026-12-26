
/* =========================================================
   CARZAWY ADMIN
   USERS & DEALERSHIPS MANAGEMENT
   Supabase • Accounts • Dealerships • Verification
========================================================= */

const supabase = window.supabaseClient;

const PAGE_SIZE = 10;

const state = {
    initialized: false,
    loading: false,
    accounts: [],
    filteredAccounts: [],
    verificationAccounts: [],
    filteredVerificationAccounts: [],
    activeTab: "all",
    accountsPage: 1,
    verificationPage: 1,
    selectedAccount: null,
    selectedVerification: null
};

const $ = (id) => document.getElementById(id);

/* =========================================================
   DOM ELEMENTS
   Re-cache every time the page is opened.
========================================================= */

let elements = {};

function cacheElements() {
    elements = {
        refresh: $("refreshCustomers"),

        total: $("customersTotalCount"),
        individuals: $("customersIndividualsCount"),
        dealerships: $("customersDealershipsCount"),
        active: $("customersActiveCount"),
        suspended: $("customersSuspendedCount"),

        statusActive: $("customerStatusActive"),
        statusSuspended: $("customerStatusSuspended"),
        statusPending: $("customerStatusPending"),
        statusDeleted: $("customerStatusDeleted"),

        tabs: document.querySelectorAll("[data-customer-tab]"),
        pendingVerificationCount: $("pendingVerificationTabCount"),

        search: $("customersSearch"),
        accountStatus: $("customersAccountStatusFilter"),
        verificationFilter: $("customersVerificationFilter"),
        planFilter: $("customersPlanFilter"),
        dateFilter: $("customersDateFilter"),
        clearFilters: $("clearCustomersFilters"),

        tableBody: $("customersTableBody"),
        loading: $("customersLoading"),
        empty: $("customersEmpty"),
        previousPage: $("customersPreviousPage"),
        currentPage: $("customersCurrentPage"),
        nextPage: $("customersNextPage"),

        verificationSearch: $("verificationSearch"),
        verificationStatus: $("verificationStatusFilter"),
        verificationTableBody: $("verificationTableBody"),
        verificationEmpty: $("verificationEmpty"),
        verificationPreviousPage: $("verificationPreviousPage"),
        verificationCurrentPage: $("verificationCurrentPage"),
        verificationNextPage: $("verificationNextPage"),

        detailsModal: $("customerDetailsModal"),
        detailsTitle: $("customerDetailsTitle"),
        detailsContent: $("customerDetailsContent"),
        detailsActions: $("customerDetailsActions"),

        editModal: $("customerEditModal"),
        editForm: $("customerEditForm"),
        editId: $("customerEditId"),
        editName: $("customerEditName"),
        editPhone: $("customerEditPhone"),
        editCity: $("customerEditCity"),
        editGovernorate: $("customerEditGovernorate"),
        editDealershipName: $("customerEditDealershipName"),
        editDealershipPhone: $("customerEditDealershipPhone"),
        editDealershipEmail: $("customerEditDealershipEmail"),
        editDealershipWhatsapp: $("customerEditDealershipWhatsapp"),
        editDealershipCity: $("customerEditDealershipCity"),
        editDealershipGovernorate: $("customerEditDealershipGovernorate"),
        editDealershipAddress: $("customerEditDealershipAddress"),
        editIsActive: $("customerEditIsActive"),
        editDealershipIsActive: $("customerEditDealershipIsActive"),
        editFormError: $("customerEditFormError"),
        saveChanges: $("saveCustomerChanges"),

        verificationModal: $("dealershipVerificationModal"),
        verificationTitle: $("dealershipVerificationTitle"),
        verificationContent: $("dealershipVerificationContent"),
        verificationActions: $("dealershipVerificationActions")
    };
}

/* =========================================================
   HELPERS
========================================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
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

function formatCurrency(value, currency = "EGP") {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    const amount = Number(value);

    if (!Number.isFinite(amount)) return "—";

    return new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency,
        maximumFractionDigits: 0
    }).format(amount);
}

function normalize(value) {
    return String(value ?? "").trim().toLowerCase();
}

function setText(element, value) {
    if (element) element.textContent = value ?? "—";
}

function showToast(message, type = "success") {
    if (typeof window.showToast === "function") {
        window.showToast(message, type);
        return;
    }

    const toast = $("adminToast");

    if (!toast) {
        console[type === "error" ? "error" : "log"](message);
        return;
    }

    toast.textContent = message;
    toast.className = `admin-toast show${type === "error" ? " error" : ""}`;

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}

function setButtonLoading(button, loading, loadingText = "Saving...") {
    if (!button) return;

    if (loading) {
        if (!button.dataset.originalText) {
            button.dataset.originalText = button.textContent.trim();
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

function getAccountStatus(account) {
    if (account.deleted_at) return "deleted";
    return account.account_is_active ? "active" : "suspended";
}

function getVerificationStatus(account) {
    if (account.account_type !== "dealership") return "not_applicable";
    return account.verification_status || "pending";
}

function getStatusLabel(status) {
    const labels = {
        active: "Active",
        suspended: "Suspended",
        deleted: "Deleted",
        pending: "Pending",
        approved: "Approved",
        rejected: "Rejected",
        not_applicable: "N/A"
    };

    return labels[status] || status || "—";
}

function getStatusBadge(status) {
    const safeStatus = escapeHTML(status || "unknown");

    return `
        <span class="status-badge status-${safeStatus}">
            ${escapeHTML(getStatusLabel(status))}
        </span>
    `;
}

function getAccountName(account) {
    if (account.account_type === "dealership") {
        return account.dealership_name || account.full_name || "Unnamed Dealership";
    }

    return account.full_name || "Unnamed User";
}

function getSubscriptionName(account) {
    return account.subscription_plan_name || "No Plan";
}

/* =========================================================
   ACCOUNT AVATAR
   Real profile image + default fallback.
========================================================= */

function getAccountAvatar(account) {
    const defaultAvatar = "/assets/images/branding/default-avatar.jpg";
    const avatarUrl = account.avatar_url || defaultAvatar;

    return `
        <img
            src="${escapeHTML(avatarUrl)}"
            alt="${escapeHTML(getAccountName(account))}"
            class="customer-avatar"
            loading="lazy"
            onerror="this.onerror=null;this.src='${defaultAvatar}';"
        >
    `;
}

function openModal(modal) {
    if (!modal) {
        console.error("[Customers] Modal element not found.");
        return;
    }

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("active");

    document.body.classList.add("modal-open");
}

function closeModal(modal) {
    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    modal.hidden = true;

    const hasOpenModal = [
        elements.detailsModal,
        elements.editModal,
        elements.verificationModal
    ].some(item => item && !item.hidden);

    if (!hasOpenModal) {
        document.body.classList.remove("modal-open");
    }
}

function getAccountById(id) {
    if (id === undefined || id === null) return null;

    return state.accounts.find(
        account => String(account.user_id) === String(id)
    ) || null;
}

/* =========================================================
   LOAD DATA
========================================================= */

async function loadCustomers(options = {}) {
    if (!supabase) {
        showToast("Supabase client is not available.", "error");
        return;
    }

    if (state.loading) return;

    state.loading = true;

    if (elements.loading) {
        elements.loading.style.display = "block";
    }

    if (elements.refresh) {
        elements.refresh.disabled = true;
    }

    try {
        const { data, error } = await supabase.rpc(
            "admin_get_customer_accounts"
        );

        if (error) throw error;

        state.accounts = Array.isArray(data) ? data : [];

        buildVerificationAccounts();
        populatePlanFilter();
        updateOverview();
        applyFilters();

        if (options.notify) {
            showToast("Accounts refreshed successfully.");
        }

    } catch (error) {
        console.error("Customers loading error:", error);
        showToast(error.message || "Failed to load accounts.", "error");

        if (!state.accounts.length) {
            renderAccountsTable([]);
            renderVerificationTable([]);
        }

    } finally {
        state.loading = false;

        if (elements.loading) {
            elements.loading.style.display = "none";
        }

        if (elements.refresh) {
            elements.refresh.disabled = false;
        }
    }
}

/* =========================================================
   OVERVIEW
========================================================= */

function updateOverview() {
    const accounts = state.accounts;

    const individuals = accounts.filter(
        account => account.account_type === "individual"
    );

    const dealerships = accounts.filter(
        account => account.account_type === "dealership"
    );

    const active = accounts.filter(
        account => getAccountStatus(account) === "active"
    );

    const suspended = accounts.filter(
        account => getAccountStatus(account) === "suspended"
    );

    const deleted = accounts.filter(
        account => getAccountStatus(account) === "deleted"
    );

    const pending = dealerships.filter(
        account =>
            getAccountStatus(account) !== "deleted" &&
            getVerificationStatus(account) === "pending"
    );

    setText(elements.total, accounts.length);
    setText(elements.individuals, individuals.length);
    setText(elements.dealerships, dealerships.length);
    setText(elements.active, active.length);
    setText(elements.suspended, suspended.length);

    setText(elements.statusActive, active.length);
    setText(elements.statusSuspended, suspended.length);
    setText(elements.statusPending, pending.length);
    setText(elements.statusDeleted, deleted.length);
    setText(elements.pendingVerificationCount, pending.length);
}

/* =========================================================
   PLAN FILTER
========================================================= */

function populatePlanFilter() {
    const select = elements.planFilter;

    if (!select) return;

    const currentValue = select.value;

    const plans = [...new Set(
        state.accounts
            .map(account => account.subscription_plan_name)
            .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));

    select.innerHTML = `
        <option value="">All Plans</option>
        ${plans.map(plan => `
            <option value="${escapeHTML(plan)}">
                ${escapeHTML(plan)}
            </option>
        `).join("")}
    `;

    if (plans.includes(currentValue)) {
        select.value = currentValue;
    }
}

/* =========================================================
   TABS & FILTERS
========================================================= */

function setActiveTab(tab) {
    state.activeTab = tab;
    state.accountsPage = 1;
    state.verificationPage = 1;

    elements.tabs.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.customerTab === tab
        );
    });

    const accountsSection = document.querySelector(
        "[data-customers-accounts-section]"
    );

    const verificationSection = document.querySelector(
        "[data-customers-verification-section]"
    );

    if (accountsSection) {
        accountsSection.style.display = tab === "verification" ? "none" : "";
    }

    if (verificationSection) {
        verificationSection.style.display = tab === "verification" ? "" : "none";
    }

    applyFilters();
}

function applyFilters() {
    const search = normalize(elements.search?.value);
    const accountStatus = elements.accountStatus?.value || "";
    const verificationStatus = elements.verificationFilter?.value || "";
    const plan = elements.planFilter?.value || "";
    const dateFilter = elements.dateFilter?.value || "";

    let accounts = [...state.accounts];

    if (state.activeTab === "individuals") {
        accounts = accounts.filter(
            account => account.account_type === "individual"
        );
    } else if (state.activeTab === "dealerships") {
        accounts = accounts.filter(
            account => account.account_type === "dealership"
        );
    }

    if (search) {
        accounts = accounts.filter(account => {
            const searchable = [
                account.full_name,
                account.email,
                account.phone,
                account.dealership_name,
                account.dealership_phone,
                account.dealership_email,
                account.city,
                account.governorate
            ].map(normalize).join(" ");

            return searchable.includes(search);
        });
    }

    if (accountStatus) {
        accounts = accounts.filter(
            account => getAccountStatus(account) === accountStatus
        );
    }

    if (verificationStatus) {
        accounts = accounts.filter(account =>
            account.account_type === "dealership" &&
            getVerificationStatus(account) === verificationStatus
        );
    }

    if (plan) {
        accounts = accounts.filter(
            account => account.subscription_plan_name === plan
        );
    }

    if (dateFilter) {
        const now = new Date();
        let cutoff = null;

        if (dateFilter === "today") {
            cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        } else if (dateFilter === "7days") {
            cutoff = new Date(now);
            cutoff.setDate(now.getDate() - 7);
        } else if (dateFilter === "30days") {
            cutoff = new Date(now);
            cutoff.setDate(now.getDate() - 30);
        } else if (dateFilter === "year") {
            cutoff = new Date(now.getFullYear(), 0, 1);
        }

        if (cutoff) {
            accounts = accounts.filter(account =>
                account.account_created_at &&
                new Date(account.account_created_at) >= cutoff
            );
        }
    }

    state.filteredAccounts = accounts;
    state.accountsPage = 1;

    renderAccountsTable(getCurrentAccountsPage());
    updateAccountsPagination();

    applyVerificationFilters();
}

function clearFilters() {
    if (elements.search) elements.search.value = "";
    if (elements.accountStatus) elements.accountStatus.value = "";
    if (elements.verificationFilter) elements.verificationFilter.value = "";
    if (elements.planFilter) elements.planFilter.value = "";
    if (elements.dateFilter) elements.dateFilter.value = "";

    applyFilters();
}

/* =========================================================
   ACCOUNTS TABLE
========================================================= */

function getCurrentAccountsPage() {
    const start = (state.accountsPage - 1) * PAGE_SIZE;

    return state.filteredAccounts.slice(start, start + PAGE_SIZE);
}


function renderAccountsTable(accounts) {
    const body = elements.tableBody;

    if (!body) return;

    if (!accounts.length) {
        body.innerHTML = "";

        if (elements.empty) {
            elements.empty.style.display = "block";
        }

        return;
    }

    if (elements.empty) {
        elements.empty.style.display = "none";
    }

    body.innerHTML = accounts.map(account => {
        const name = getAccountName(account);
        const status = getAccountStatus(account);

        const type = account.account_type === "dealership"
            ? "Dealership"
            : "Individual";

        const avatar = getAccountAvatar(account);

        return `
            <tr>
                <td>
                    <div class="customer-account-cell">
                        ${avatar}

                        <div class="customer-account-info">
                            <strong>${escapeHTML(name)}</strong>
                            <small>${escapeHTML(account.full_name || "—")}</small>
                        </div>
                    </div>
                </td>

                <td>${escapeHTML(account.email || "—")}</td>

                <td>
                    ${escapeHTML(account.phone || account.dealership_phone || "—")}
                </td>

                <td>
                    <span class="account-type-badge ${escapeHTML(account.account_type)}">
                        ${type}
                    </span>
                </td>

                <td>${getStatusBadge(status)}</td>

                <td>
                    <div class="customer-subscription-cell">
                        <strong>${escapeHTML(getSubscriptionName(account))}</strong>
                        <small>${escapeHTML(account.subscription_status || "No active subscription")}</small>
                    </div>
                </td>

                <td>${formatDate(account.account_created_at)}</td>

                <td>
                    <div class="customer-row-actions">

                        <button
                            type="button"
                            class="table-action-button customer-view-action"
                            data-action="view"
                            data-customer-id="${escapeHTML(account.user_id)}"
                            title="View account">
                            View
                        </button>

                        ${status !== "deleted" ? `
                            <button
                                type="button"
                                class="table-action-button customer-edit-action"
                                data-action="edit"
                                data-customer-id="${escapeHTML(account.user_id)}"
                                title="Edit account">
                                Edit
                            </button>
                        ` : ""}

                        ${account.account_type === "dealership" && status !== "deleted" ? `
                            <button
                                type="button"
                                class="table-action-button"
                                data-action="verify"
                                data-customer-id="${escapeHTML(account.user_id)}"
                                title="Review dealership">
                                Review
                            </button>
                        ` : ""}

                    </div>
                </td>
            </tr>
        `;
    }).join("");
}



function showCustomerStatusConfirmation(account, activate) {
    return new Promise(resolve => {
        const existingModal = document.getElementById("customerStatusConfirmModal");
        existingModal?.remove();

        const name = getAccountName(account);

        const modal = document.createElement("div");
        modal.id = "customerStatusConfirmModal";
        modal.className = "customer-status-confirm-overlay";

        modal.innerHTML = `
            <div
                class="customer-status-confirm-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="customerStatusConfirmTitle"
            >
                <div class="customer-status-confirm-icon ${activate ? "activate" : "suspend"}">
                    <span>${activate ? "✓" : "Ⅱ"}</span>
                </div>

                <span class="customer-status-confirm-eyebrow">
                    ACCOUNT MANAGEMENT
                </span>

                <h3 id="customerStatusConfirmTitle">
                    ${activate ? "Activate Account?" : "Suspend Account?"}
                </h3>

                <p class="customer-status-confirm-description">
                    Are you sure you want to
                    <strong>${activate ? "activate" : "suspend"}</strong>
                    this account?
                </p>

                <div class="customer-status-confirm-account">
                    <span class="customer-status-confirm-avatar">
                        ${(name || "U").trim().charAt(0).toUpperCase()}
                    </span>

                    <div>
                        <strong class="customer-status-confirm-name"></strong>
                        <small>${activate ? "Account will become active" : "Account access will be suspended"}</small>
                    </div>
                </div>

                <div class="customer-status-confirm-note ${activate ? "activate" : "suspend"}">
                <span>${activate ? "✓" : "!"}</span>
                    <p>
                        ${
                            activate
                                ? "The account will be reactivated and will regain access to the platform."
                                : account.account_type === "dealership"
                                    ? "The account will be suspended. Its dealership visibility and verification status will remain unchanged."
                                    : "The individual account will be suspended and will lose access to the platform until reactivated."
                        }
                    </p>
                </div>

                <div class="customer-status-confirm-actions">
                    <button type="button" class="customer-confirm-cancel">
                        Cancel
                    </button>

                    <button type="button" class="customer-confirm-submit ${activate ? "activate" : "suspend"}">
                        ${activate ? "Activate Account" : "Suspend Account"}
                    </button>
                </div>
            </div>
        `;

        modal.querySelector(".customer-status-confirm-name").textContent = name;

        document.body.appendChild(modal);
        document.body.classList.add("customer-confirm-open");

        const cancelButton = modal.querySelector(".customer-confirm-cancel");
        const confirmButton = modal.querySelector(".customer-confirm-submit");

        let settled = false;

        const finish = result => {
            if (settled) return;
            settled = true;

            document.removeEventListener("keydown", handleEscape);
            modal.classList.remove("visible");
            document.body.classList.remove("customer-confirm-open");

            setTimeout(() => modal.remove(), 180);

            resolve(result);
        };

        const handleEscape = event => {
            if (event.key === "Escape") {
                finish(false);
            }
        };

        cancelButton.addEventListener("click", () => finish(false));
        confirmButton.addEventListener("click", () => finish(true));

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                finish(false);
            }
        });

        document.addEventListener("keydown", handleEscape);

        requestAnimationFrame(() => {
            modal.classList.add("visible");
            cancelButton.focus();
        });
    });
}


async function toggleCustomerAccountStatus(userId, button) {
    const account = getAccountById(userId);

    if (!account || !button) return;

    const isCurrentlyActive = account.account_is_active === true;
    const newStatus = !isCurrentlyActive;
    const confirmed = await showCustomerStatusConfirmation(
        account,
        newStatus
    );
    
    if (!confirmed) return;

    button.disabled = true;
    button.classList.add("loading");

    try {
        const { error } = await supabase.rpc(
            "admin_set_customer_account_status",
            {
                p_user_id: userId,
                p_is_active: newStatus
            }
        );

        if (error) throw error;

        await loadCustomers();

        const updatedAccount = getAccountById(userId);

        if (updatedAccount) {
            showCustomerDetails(updatedAccount);
        }

        showToast(
            newStatus
                ? "Account activated successfully."
                : "Account suspended successfully.",
            "success"
        );

    } catch (error) {
        console.error("Account status update failed:", error);

        showToast(
            error.message || "Failed to update account status.",
            "error"
        );

        button.disabled = false;
        button.classList.remove("loading");
    }
}


/* =========================================================
   SOFT DELETE ACCOUNT
========================================================= */

function showDeleteAccountConfirmation(account) {
    return new Promise(resolve => {
        document.getElementById("customerDeleteConfirmModal")?.remove();

        const name = getAccountName(account);
        const isDealership = account.account_type === "dealership";
        const avatar = account.avatar_url || "/assets/images/branding/default-avatar.jpg";

        const modal = document.createElement("div");
        modal.id = "customerDeleteConfirmModal";
        modal.className = "customer-delete-confirm-overlay";

        modal.innerHTML = `
            <div
                class="customer-delete-confirm-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="customerDeleteConfirmTitle">

                <div class="customer-delete-confirm-icon" aria-hidden="true">!</div>

                <span class="customer-delete-confirm-eyebrow">ACCOUNT MANAGEMENT</span>

                <h3 id="customerDeleteConfirmTitle">Delete Account?</h3>

                <p class="customer-delete-description">
                    This account will be removed from active platform usage.
                </p>

                <div class="customer-delete-account">
                    <img
                        src="${escapeHTML(avatar)}"
                        alt=""
                        onerror="this.onerror=null;this.src='/assets/images/branding/default-avatar.jpg';">
                    <div>
                        <strong class="customer-delete-account-name"></strong>
                        <small>${isDealership ? "Dealership Account" : "Individual Account"}</small>
                    </div>
                </div>

                <div class="customer-delete-warning">
                    <span aria-hidden="true">!</span>
                    <div>
                        <strong>Soft deletion — data will be retained</strong>
                        <p>
                            The account will lose platform access. Its listings and dealership
                            page will be hidden from the public. Related records and financial
                            history will remain stored. Dealership visibility and verification
                            settings will not be changed.
                        </p>
                    </div>
                </div>

                <div class="customer-delete-actions">
                    <button type="button" class="customer-delete-cancel">Cancel</button>
                    <button type="button" class="customer-delete-confirm">Delete Account</button>
                </div>
            </div>
        `;

        modal.querySelector(".customer-delete-account-name").textContent = name;
        document.body.appendChild(modal);
        document.body.classList.add("customer-confirm-open");

        const cancelButton = modal.querySelector(".customer-delete-cancel");
        const confirmButton = modal.querySelector(".customer-delete-confirm");
        let settled = false;

        const finish = result => {
            if (settled) return;
            settled = true;

            document.removeEventListener("keydown", handleEscape);
            modal.classList.remove("visible");
            document.body.classList.remove("customer-confirm-open");
            setTimeout(() => modal.remove(), 180);
            resolve(result);
        };

        const handleEscape = event => {
            if (event.key === "Escape") finish(false);
        };

        cancelButton.addEventListener("click", () => finish(false));
        confirmButton.addEventListener("click", () => finish(true));
        modal.addEventListener("click", event => {
            if (event.target === modal) finish(false);
        });
        document.addEventListener("keydown", handleEscape);

        requestAnimationFrame(() => {
            modal.classList.add("visible");
            cancelButton.focus();
        });
    });
}

function showRestoreAccountConfirmation(account) {
    return new Promise(resolve => {
        document.getElementById("customerRestoreConfirmModal")?.remove();

        const name = getAccountName(account);
        const isDealership = account.account_type === "dealership";
        const avatar = account.avatar_url || "/assets/images/branding/default-avatar.jpg";
        const modal = document.createElement("div");
        modal.id = "customerRestoreConfirmModal";
        modal.className = "customer-delete-confirm-overlay customer-restore-confirm-overlay";

        modal.innerHTML = `
            <div class="customer-delete-confirm-dialog customer-restore-confirm-dialog"
                 role="dialog" aria-modal="true" aria-labelledby="customerRestoreConfirmTitle">
                <div class="customer-delete-confirm-icon customer-restore-confirm-icon" aria-hidden="true">↻</div>
                <span class="customer-delete-confirm-eyebrow">ACCOUNT MANAGEMENT</span>
                <h3 id="customerRestoreConfirmTitle">Restore Account?</h3>
                <p class="customer-delete-description">
                    This account will be restored and regain access to Carzawy.
                </p>
                <div class="customer-delete-account">
                    <img src="${escapeHTML(avatar)}" alt=""
                         onerror="this.onerror=null;this.src='/assets/images/branding/default-avatar.jpg';">
                    <div>
                        <strong class="customer-restore-account-name"></strong>
                        <small>${isDealership ? "Dealership Account" : "Individual Account"}</small>
                    </div>
                </div>
                <div class="customer-delete-warning customer-restore-warning">
                    <span aria-hidden="true">i</span>
                    <div>
                        <strong>Account access will be re-enabled</strong>
                        <p>
                            The account will become Active. Its existing listings and dealership
                            visibility settings will be preserved; public visibility will follow
                            the account's existing listing and dealership settings.
                        </p>
                    </div>
                </div>
                <div class="customer-delete-actions customer-restore-actions">
                    <button type="button" class="customer-delete-cancel">Cancel</button>
                    <button type="button" class="customer-delete-confirm customer-restore-confirm">Restore Account</button>
                </div>
            </div>
        `;

        modal.querySelector(".customer-restore-account-name").textContent = name;
        document.body.appendChild(modal);
        document.body.classList.add("customer-confirm-open");

        const cancelButton = modal.querySelector(".customer-delete-cancel");
        const confirmButton = modal.querySelector(".customer-delete-confirm");
        let settled = false;
        const finish = result => {
            if (settled) return;
            settled = true;
            document.removeEventListener("keydown", handleEscape);
            modal.classList.remove("visible");
            document.body.classList.remove("customer-confirm-open");
            setTimeout(() => modal.remove(), 180);
            resolve(result);
        };
        const handleEscape = event => {
            if (event.key === "Escape") finish(false);
        };
        cancelButton.addEventListener("click", () => finish(false));
        confirmButton.addEventListener("click", () => finish(true));
        modal.addEventListener("click", event => {
            if (event.target === modal) finish(false);
        });
        document.addEventListener("keydown", handleEscape);
        requestAnimationFrame(() => {
            modal.classList.add("visible");
            cancelButton.focus();
        });
    });
}

async function restoreCustomerAccount(userId, button) {
    const account = getAccountById(userId);
    if (!account || !button) return;

    if (!account.deleted_at && getAccountStatus(account) !== "deleted") {
        showToast("This account is not deleted.", "error");
        return;
    }

    const confirmed = await showRestoreAccountConfirmation(account);
    if (!confirmed) return;

    button.disabled = true;
    button.classList.add("loading");

    try {
        const { error } = await supabase.rpc(
            "admin_restore_customer_account",
            { p_user_id: userId }
        );
        if (error) throw error;

        await loadCustomers();
        const restoredAccount = getAccountById(userId);
        if (restoredAccount) showCustomerDetails(restoredAccount);

        showToast("Account restored successfully.", "success");
    } catch (error) {
        console.error("Account restoration failed:", error);
        showToast(error.message || "Failed to restore account.", "error");
        button.disabled = false;
        button.classList.remove("loading");
    }
}


async function deleteCustomerAccount(userId, button) {
    const account = getAccountById(userId);

    if (!account || !button) return;

    if (account.deleted_at || getAccountStatus(account) === "deleted") {
        showToast("This account has already been deleted.", "error");
        return;
    }

    const confirmed = await showDeleteAccountConfirmation(account);
    if (!confirmed) return;

    button.disabled = true;
    button.classList.add("loading");

    try {
        const { data, error } = await supabase.rpc(
            "admin_delete_customer_account",
            { p_user_id: userId }
        );

        if (error) throw error;
        if (data && data.success === false) {
            throw new Error(data.message || "Account deletion was not completed.");
        }

        closeModal(elements.detailsModal);
        state.selectedAccount = null;

        await loadCustomers();

        showToast("Account deleted successfully.", "success");

    } catch (error) {
        console.error("Account deletion failed:", error);
        showToast(error.message || "Failed to delete account.", "error");

        button.disabled = false;
        button.classList.remove("loading");
    }
}



function updateAccountsPagination() {
    const totalPages = Math.max(
        1,
        Math.ceil(state.filteredAccounts.length / PAGE_SIZE)
    );

    state.accountsPage = Math.min(state.accountsPage, totalPages);

    setText(
        elements.currentPage,
        `${state.accountsPage} / ${totalPages}`
    );

    if (elements.previousPage) {
        elements.previousPage.disabled = state.accountsPage <= 1;
    }

    if (elements.nextPage) {
        elements.nextPage.disabled = state.accountsPage >= totalPages;
    }
}

/* =========================================================
   DEALERSHIP VERIFICATION TABLE
========================================================= */

function buildVerificationAccounts() {
    // Deleted dealerships remain visible in All Accounts, but must not
    // remain in the active verification work queue.
    state.verificationAccounts = state.accounts.filter(
        account =>
            account.account_type === "dealership" &&
            !account.deleted_at
    );
}

function applyVerificationFilters() {
    const search = normalize(elements.verificationSearch?.value);
    const status = elements.verificationStatus?.value || "";

    let accounts = [...state.verificationAccounts];

    if (search) {
        accounts = accounts.filter(account => {
            const searchable = [
                account.dealership_name,
                account.full_name,
                account.email,
                account.dealership_email,
                account.dealership_phone,
                account.dealership_city,
                account.dealership_governorate
            ].map(normalize).join(" ");

            return searchable.includes(search);
        });
    }

    if (status) {
        accounts = accounts.filter(
            account => getVerificationStatus(account) === status
        );
    }

    state.filteredVerificationAccounts = accounts;
    state.verificationPage = 1;

    renderVerificationTable(getCurrentVerificationPage());
    updateVerificationPagination();
}

function getCurrentVerificationPage() {
    const start = (state.verificationPage - 1) * PAGE_SIZE;

    return state.filteredVerificationAccounts.slice(start, start + PAGE_SIZE);
}

function renderVerificationTable(accounts) {
    const body = elements.verificationTableBody;

    if (!body) return;

    if (!accounts.length) {
        body.innerHTML = "";

        if (elements.verificationEmpty) {
            elements.verificationEmpty.style.display = "block";
        }

        return;
    }

    if (elements.verificationEmpty) {
        elements.verificationEmpty.style.display = "none";
    }

    body.innerHTML = accounts.map(account => {
        const location = [
            account.dealership_city,
            account.dealership_governorate
        ].filter(Boolean).join(", ");

        return `
            <tr>
                <td>
                    <strong>${escapeHTML(account.dealership_name || "Unnamed Dealership")}</strong>
                </td>

                <td>${escapeHTML(account.full_name || "—")}</td>
                <td>${escapeHTML(account.dealership_email || account.email || "—")}</td>
                <td>${escapeHTML(account.dealership_phone || account.phone || "—")}</td>
                <td>${escapeHTML(location || "—")}</td>
                <td>${formatDate(account.account_created_at)}</td>
                <td>${getStatusBadge(getVerificationStatus(account))}</td>

                <td>
                    <button
                        type="button"
                        class="table-action-button"
                        data-action="verify"
                        data-customer-id="${escapeHTML(account.user_id)}">
                        Review
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function updateVerificationPagination() {
    const totalPages = Math.max(
        1,
        Math.ceil(state.filteredVerificationAccounts.length / PAGE_SIZE)
    );

    state.verificationPage = Math.min(
        state.verificationPage,
        totalPages
    );

    setText(
        elements.verificationCurrentPage,
        `${state.verificationPage} / ${totalPages}`
    );

    if (elements.verificationPreviousPage) {
        elements.verificationPreviousPage.disabled =
            state.verificationPage <= 1;
    }

    if (elements.verificationNextPage) {
        elements.verificationNextPage.disabled =
            state.verificationPage >= totalPages;
    }
}

/* =========================================================
   ACCOUNT DETAILS MODAL
========================================================= */


function showCustomerDetails(account) {
    if (!account) return;

    state.selectedAccount = account;

    const isDealership = account.account_type === "dealership";
    const avatar = account.avatar_url || "/assets/images/branding/default-avatar.jpg";
    const status = getAccountStatus(account);
    const isDeleted = status === "deleted";
    const isActive = account.account_is_active === true;

    const value = (item) => escapeHTML(item ?? "—");
    const date = (item) => item ? formatDateTime(item) : "—";

    const detailSection = (title, icon, rows) => `
        <section class="customer-profile-section">
            <div class="customer-profile-section-heading">
                <span class="customer-section-icon">${icon}</span>
                <h3>${title}</h3>
            </div>

            <div class="customer-profile-grid">
                ${rows.map(([label, content]) => `
                    <div class="customer-profile-field">
                        <span>${label}</span>
                        <strong>${value(content)}</strong>
                    </div>
                `).join("")}
            </div>
        </section>
    `;

    if (elements.detailsTitle) {
        elements.detailsTitle.textContent = "Account Profile";
    }

    if (elements.detailsContent) {
        elements.detailsContent.innerHTML = `
            <div class="customer-profile">

                <div class="customer-profile-hero">
                    <img
                        class="customer-profile-avatar"
                        src="${escapeHTML(avatar)}"
                        alt="${value(getAccountName(account))}"
                        onerror="this.onerror=null;this.src='/assets/images/branding/default-avatar.jpg';"
                    >

                    <div class="customer-profile-identity">
                        <span class="customer-profile-eyebrow">
                            ${isDealership ? "DEALERSHIP ACCOUNT" : "INDIVIDUAL ACCOUNT"}
                        </span>

                        <h2>${value(getAccountName(account))}</h2>
                        <p>${value(account.email)}</p>

                        <div class="customer-profile-badges">
                            <span class="customer-profile-type ${isDealership ? "dealership" : "individual"}">
                                ${isDealership ? "Dealership" : "Individual"}
                            </span>

                            <span class="customer-profile-status ${status === "active" ? "active" : "inactive"}">
                                ${value(getStatusLabel(status))}
                            </span>
                        </div>
                    </div>
                </div>

                <div class="customer-profile-meta">
                    <div>
                        <span>ACCOUNT ID</span>
                        <strong>${value(account.user_id)}</strong>
                    </div>

                    <div>
                        <span>MEMBER SINCE</span>
                        <strong>${value(date(account.account_created_at))}</strong>
                    </div>
                </div>

                ${detailSection("Personal Information", "01", [
                    ["Full Name", account.full_name],
                    ["Email Address", account.email],
                    ["Phone Number", account.phone],
                    ["City", account.city],
                    ["Governorate", account.governorate]
                ])}

                ${isDealership ? detailSection("Dealership Information", "02", [
                    ["Business Name", account.dealership_name],
                    ["Business Phone", account.dealership_phone],
                    ["Business Email", account.dealership_email],
                    ["WhatsApp", account.dealership_whatsapp],
                    ["City", account.dealership_city],
                    ["Governorate", account.dealership_governorate],
                    ["Business Address", account.dealership_address],
                    ["Public Visibility", account.dealership_is_active ? "Visible" : "Hidden"],
                    ["Verification", getStatusLabel(getVerificationStatus(account))]
                ]) : ""}

                ${detailSection(
                    "Subscription Information",
                    isDealership ? "03" : "02",
                    [
                        ["Subscription Plan", account.subscription_plan_name],
                        ["Subscription Status", account.subscription_status],
                        ["Start Date", date(account.subscription_starts_at)],
                        ["End Date", date(account.subscription_ends_at)],
                        ["Auto Renewal", account.subscription_auto_renew ? "Enabled" : "Disabled"]
                    ]
                )}

                ${account.deleted_at ? detailSection("Account History", "04", [
                    ["Deleted At", date(account.deleted_at)]
                ]) : ""}

            </div>
        `;
    }

    if (elements.detailsActions) {
        elements.detailsActions.innerHTML = `
            <button
                type="button"
                class="customer-modal-button secondary"
                data-action="close-details">
                Close
            </button>

            ${isDeleted ? `
                <button
                    type="button"
                    class="customer-modal-button customer-restore-button"
                    data-action="restore-account"
                    data-customer-id="${escapeHTML(account.user_id)}">
                    <span aria-hidden="true">↻</span>
                    Restore Account
                </button>
            ` : `
                <button
                    type="button"
                    class="customer-modal-button ${isActive ? "suspend" : "activate"}"
                    data-action="toggle-status"
                    data-customer-id="${escapeHTML(account.user_id)}">
                    <span>${isActive ? "Ⅱ" : "✓"}</span>
                    ${isActive ? "Suspend Account" : "Activate Account"}
                </button>

                <button
                    type="button"
                    class="customer-modal-button primary"
                    data-action="edit"
                    data-customer-id="${escapeHTML(account.user_id)}">
                    <span>✎</span>
                    Edit Account
                </button>

                <button
                    type="button"
                    class="customer-modal-button customer-delete-button"
                    data-action="delete-account"
                    data-customer-id="${escapeHTML(account.user_id)}">
                    <span aria-hidden="true">⌫</span>
                    Delete Account
                </button>
            `}
        `;
    }

    openModal(elements.detailsModal);
}

/* =========================================================
   EDIT ACCOUNT MODAL
========================================================= */

function setInputValue(element, value) {
    if (element) element.value = value ?? "";
}

function setCheckboxValue(element, value) {
    if (element) element.checked = Boolean(value);
}

function showEditModal(account) {
    if (!account || account.deleted_at) return;

    state.selectedAccount = account;

    setInputValue(elements.editId, account.user_id);
    setInputValue(elements.editName, account.full_name);
    setInputValue(elements.editPhone, account.phone);
    setInputValue(elements.editCity, account.city);
    setInputValue(elements.editGovernorate, account.governorate);

    setInputValue(elements.editDealershipName, account.dealership_name);
    setInputValue(elements.editDealershipPhone, account.dealership_phone);
    setInputValue(elements.editDealershipEmail, account.dealership_email);
    setInputValue(elements.editDealershipWhatsapp, account.dealership_whatsapp);
    setInputValue(elements.editDealershipCity, account.dealership_city);
    setInputValue(elements.editDealershipGovernorate, account.dealership_governorate);
    setInputValue(elements.editDealershipAddress, account.dealership_address);

    setCheckboxValue(
        elements.editIsActive,
        account.account_is_active
    );

    setCheckboxValue(
        elements.editDealershipIsActive,
        account.dealership_is_active
    );

    const dealershipFields = [
        elements.editDealershipName,
        elements.editDealershipPhone,
        elements.editDealershipEmail,
        elements.editDealershipWhatsapp,
        elements.editDealershipCity,
        elements.editDealershipGovernorate,
        elements.editDealershipAddress,
        elements.editDealershipIsActive
    ];

    dealershipFields.forEach(element => {
        const field = element?.closest(".form-group, .form-field, .admin-form-group");

        if (field) {
            field.style.display =
                account.account_type === "dealership" ? "" : "none";
        }
    });

    if (elements.editFormError) {
        elements.editFormError.textContent = "";
        elements.editFormError.style.display = "none";
    }

    if (elements.editModal) {
        const title = elements.editModal.querySelector("#customerEditTitle");

        if (title) {
            title.textContent = `Edit ${getAccountName(account)}`;
        }
    }

    openModal(elements.editModal);
}

function showEditError(message) {
    if (!elements.editFormError) {
        showToast(message, "error");
        return;
    }

    elements.editFormError.textContent = message;
    elements.editFormError.style.display = "block";
}


async function saveCustomerChanges(event) {
    event?.preventDefault();

    const account = state.selectedAccount;

    if (!account) return;

    const userId = account.user_id;
    const isDealership = account.account_type === "dealership";

    const fullName = elements.editName?.value.trim() || "";
    const dealershipName = elements.editDealershipName?.value.trim() || "";

    if (isDealership && !dealershipName) {
        showToast("Dealership name is required.", "error");
        elements.editDealershipName?.focus();
        return;
    }

    if (!isDealership && !fullName) {
        showToast("Customer name is required.", "error");
        elements.editName?.focus();
        return;
    }

    const saveButton = elements.saveChanges;

    if (saveButton) {
        saveButton.disabled = true;
        saveButton.classList.add("loading");
    }

    try {
        const { error } = await supabase.rpc(
            "admin_update_customer_account",
            {
                p_user_id: userId,

                p_full_name: fullName,
                p_phone: elements.editPhone?.value.trim() || null,
                p_city: elements.editCity?.value.trim() || null,
                p_governorate: elements.editGovernorate?.value.trim() || null,
                p_account_is_active: elements.editIsActive?.checked ?? true,

                p_dealership_name: isDealership
                    ? dealershipName
                    : null,

                p_dealership_phone: isDealership
                    ? elements.editDealershipPhone?.value.trim() || null
                    : null,

                p_dealership_email: isDealership
                    ? elements.editDealershipEmail?.value.trim() || null
                    : null,

                p_dealership_whatsapp: isDealership
                    ? elements.editDealershipWhatsapp?.value.trim() || null
                    : null,

                p_dealership_city: isDealership
                    ? elements.editDealershipCity?.value.trim() || null
                    : null,

                p_dealership_governorate: isDealership
                    ? elements.editDealershipGovernorate?.value.trim() || null
                    : null,

                p_dealership_address: isDealership
                    ? elements.editDealershipAddress?.value.trim() || null
                    : null,

                p_dealership_is_active: isDealership
                    ? elements.editDealershipIsActive?.checked ?? true
                    : null
            }
        );

        if (error) throw error;

        closeModal(elements.editModal);

        await loadCustomers();

        showToast(
            "Customer account updated successfully.",
            "success"
        );

    } catch (error) {
        console.error("Customer update failed:", error);

        showToast(
            error.message || "Failed to update customer account.",
            "error"
        );

    } finally {
        if (saveButton) {
            saveButton.disabled = false;
            saveButton.classList.remove("loading");
        }
    }
}


/* =========================================================
   DEALERSHIP VERIFICATION MODAL
========================================================= */

function showVerificationModal(account) {
    if (!account || account.account_type !== "dealership" || account.deleted_at) return;

    state.selectedVerification = account;

    if (elements.verificationTitle) {
        elements.verificationTitle.textContent =
            account.dealership_name || "Dealership Verification";
    }

    const location = [
        account.dealership_city,
        account.dealership_governorate
    ].filter(Boolean).join(", ");

    if (elements.verificationContent) {
        elements.verificationContent.innerHTML = `
            <div class="customer-details-section">
                <h3>Dealership Details</h3>

                <div class="customer-details-grid">
                    <div class="customer-detail-item">
                        <span>Dealership Name</span>
                        <strong>${escapeHTML(account.dealership_name || "—")}</strong>
                    </div>

                    <div class="customer-detail-item">
                        <span>Owner</span>
                        <strong>${escapeHTML(account.full_name || "—")}</strong>
                    </div>

                    <div class="customer-detail-item">
                        <span>Email</span>
                        <strong>${escapeHTML(account.dealership_email || account.email || "—")}</strong>
                    </div>

                    <div class="customer-detail-item">
                        <span>Phone</span>
                        <strong>${escapeHTML(account.dealership_phone || account.phone || "—")}</strong>
                    </div>

                    <div class="customer-detail-item">
                        <span>WhatsApp</span>
                        <strong>${escapeHTML(account.dealership_whatsapp || "—")}</strong>
                    </div>

                    <div class="customer-detail-item">
                        <span>Location</span>
                        <strong>${escapeHTML(location || "—")}</strong>
                    </div>

                    <div class="customer-detail-item">
                        <span>Address</span>
                        <strong>${escapeHTML(account.dealership_address || "—")}</strong>
                    </div>

                    <div class="customer-detail-item">
                        <span>Current Verification</span>
                        <strong>${escapeHTML(getStatusLabel(getVerificationStatus(account)))}</strong>
                    </div>

                    <div class="customer-detail-item">
                        <span>Account Status</span>
                        <strong>${escapeHTML(getStatusLabel(getAccountStatus(account)))}</strong>
                    </div>
                </div>
            </div>
        `;
    }

    if (elements.verificationActions) {
        const currentStatus = getVerificationStatus(account);

        elements.verificationActions.innerHTML = `
            <button
                type="button"
                class="admin-secondary-button"
                data-action="close-verification">
                Close
            </button>

            <button
                type="button"
                class="admin-danger-button"
                data-action="reject-verification"
                data-customer-id="${escapeHTML(account.user_id)}"
                ${currentStatus === "rejected" ? "disabled" : ""}>
                Reject
            </button>

            <button
                type="button"
                class="admin-primary-button"
                data-action="approve-verification"
                data-customer-id="${escapeHTML(account.user_id)}"
                ${currentStatus === "approved" ? "disabled" : ""}>
                Approve Dealership
            </button>
        `;
    }

    openModal(elements.verificationModal);
}

async function updateDealershipVerification(userId, status, button) {
    const account = getAccountById(userId);

    if (!account || account.deleted_at || !account.dealership_id) {
        showToast("Dealership record was not found.", "error");
        return;
    }

    if (!["approved", "rejected"].includes(status)) return;

    const confirmation = status === "approved"
        ? "Approve this dealership?"
        : "Reject this dealership verification request?";

    if (!window.confirm(confirmation)) return;

    setButtonLoading(
        button,
        true,
        status === "approved" ? "Approving..." : "Rejecting..."
    );

    try {
        const { error } = await supabase
            .from("dealerships")
            .update({ verification_status: status })
            .eq("owner_id", userId);

        if (error) throw error;

        closeModal(elements.verificationModal);

        await loadCustomers();

        showToast(
            status === "approved"
                ? "Dealership approved successfully."
                : "Dealership verification rejected."
        );

    } catch (error) {
        console.error("Dealership verification error:", error);
        showToast(error.message || "Failed to update verification.", "error");
    } finally {
        setButtonLoading(button, false);
    }
}

/* =========================================================
   EVENT HANDLERS
========================================================= */


function handleTableActions(event) {
    const target = event.target instanceof Element
        ? event.target
        : event.target?.parentElement;

    const button = target?.closest("button[data-action]");

    if (!button) return;

    event.preventDefault();
    event.stopPropagation();

    const action = button.dataset.action;
    const userId = button.dataset.customerId;

    if (action === "close-details") {
        closeModal(elements.detailsModal);
        return;
    }

    if (action === "close-verification") {
        closeModal(elements.verificationModal);
        return;
    }

    const account = getAccountById(userId);

    if (!account) {
        console.error("[Customers] Account not found:", userId);
        showToast("Could not find this account. Please refresh the data.", "error");
        return;
    }

    if (action === "view") {
        showCustomerDetails(account);
        return;
    }

    if (action === "edit") {
        closeModal(elements.detailsModal);
        showEditModal(account);
        return;
    }

    if (action === "toggle-status") {
        toggleCustomerAccountStatus(userId, button);
        return;
    }

    if (action === "delete-account") {
        deleteCustomerAccount(userId, button);
        return;
    }

    if (action === "restore-account") {
        restoreCustomerAccount(userId, button);
        return;
    }

    if (action === "verify") {
        showVerificationModal(account);
        return;
    }

    if (action === "approve-verification") {
        updateDealershipVerification(userId, "approved", button);
        return;
    }

    if (action === "reject-verification") {
        updateDealershipVerification(userId, "rejected", button);
    }
}

/* =========================================================
   ESCAPE KEY HANDLER
   Keep one document-level listener.
========================================================= */

function handleCustomerEscape(event) {
    if (event.key !== "Escape") return;

    closeModal(elements.detailsModal);
    closeModal(elements.editModal);
    closeModal(elements.verificationModal);
}

/* =========================================================
   BIND EVENTS
========================================================= */


function bindEvents() {
    elements.refresh?.addEventListener("click", () => {
        loadCustomers({ notify: true });
    });

    elements.tabs.forEach(button => {
        button.addEventListener("click", () => {
            setActiveTab(button.dataset.customerTab);
        });
    });

    [
        elements.search,
        elements.accountStatus,
        elements.verificationFilter,
        elements.planFilter,
        elements.dateFilter
    ].forEach(element => {
        element?.addEventListener(
            element === elements.search ? "input" : "change",
            applyFilters
        );
    });

    elements.clearFilters?.addEventListener("click", clearFilters);

    elements.previousPage?.addEventListener("click", () => {
        if (state.accountsPage > 1) {
            state.accountsPage--;
            renderAccountsTable(getCurrentAccountsPage());
            updateAccountsPagination();
        }
    });

    elements.nextPage?.addEventListener("click", () => {
        const totalPages = Math.ceil(
            state.filteredAccounts.length / PAGE_SIZE
        );

        if (state.accountsPage < totalPages) {
            state.accountsPage++;
            renderAccountsTable(getCurrentAccountsPage());
            updateAccountsPagination();
        }
    });

    elements.verificationSearch?.addEventListener(
        "input",
        applyVerificationFilters
    );

    elements.verificationStatus?.addEventListener(
        "change",
        applyVerificationFilters
    );

    elements.verificationPreviousPage?.addEventListener("click", () => {
        if (state.verificationPage > 1) {
            state.verificationPage--;
            renderVerificationTable(getCurrentVerificationPage());
            updateVerificationPagination();
        }
    });

    elements.verificationNextPage?.addEventListener("click", () => {
        const totalPages = Math.ceil(
            state.filteredVerificationAccounts.length / PAGE_SIZE
        );

        if (state.verificationPage < totalPages) {
            state.verificationPage++;
            renderVerificationTable(getCurrentVerificationPage());
            updateVerificationPagination();
        }
    });

    // Delegated actions for account, verification, and details controls
    elements.tableBody?.addEventListener("click", handleTableActions);
    elements.verificationTableBody?.addEventListener("click", handleTableActions);
    elements.detailsActions?.addEventListener("click", handleTableActions);
    elements.verificationActions?.addEventListener("click", handleTableActions);

    elements.editForm?.addEventListener("submit", saveCustomerChanges);

    $("closeCustomerDetails")?.addEventListener("click", () => {
        closeModal(elements.detailsModal);
    });

    $("dismissCustomerDetails")?.addEventListener("click", () => {
        closeModal(elements.detailsModal);
    });

    $("closeCustomerEdit")?.addEventListener("click", () => {
        closeModal(elements.editModal);
    });

    $("dismissCustomerEdit")?.addEventListener("click", () => {
        closeModal(elements.editModal);
    });

    $("cancelCustomerEdit")?.addEventListener("click", () => {
        closeModal(elements.editModal);
    });

    $("closeDealershipVerification")?.addEventListener("click", () => {
        closeModal(elements.verificationModal);
    });

    $("dismissDealershipVerification")?.addEventListener("click", () => {
        closeModal(elements.verificationModal);
    });

    [
        elements.detailsModal,
        elements.editModal,
        elements.verificationModal
    ].forEach(modal => {
        modal?.addEventListener("click", event => {
            if (
                event.target === modal ||
                event.target.classList.contains("admin-modal-backdrop")
            ) {
                closeModal(modal);
            }
        });
    });

    document.removeEventListener("keydown", handleCustomerEscape);
    document.addEventListener("keydown", handleCustomerEscape);
}

/* =========================================================
   INITIALIZATION
========================================================= */

export async function init() {
    if (!supabase) {
        showToast("Supabase client is not available.", "error");
        return;
    }

    // Important:
    // dashboard.js replaces the page HTML during navigation.
    // Old DOM references must never be reused.
    cacheElements();

    // Bind events to the currently loaded page elements.
    bindEvents();

    state.initialized = true;

    setActiveTab("all");

    await loadCustomers();
}

export async function refresh() {
    // Always reconnect to the current page elements.
    cacheElements();

    await loadCustomers({ notify: true });
}