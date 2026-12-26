/* =========================================================
   CARZAWY ADMIN
   PAYMENTS MANAGEMENT
   SUPABASE • FILTERS • PAGINATION • DETAILS • EXPORT
========================================================= */

const supabase = window.supabaseClient;

const PAGE_SIZE = 10;

let currentPage = 1;
let totalTransactions = 0;
let currentTransactions = [];
let activeRequest = 0;
let searchTimeout = null;

/* Prevent duplicate global keyboard listeners */
let documentEventsInitialized = false;


/* =========================================================
   ELEMENTS
========================================================= */

function getElements() {
    return {
        totalRevenue: document.getElementById("paymentsTotalRevenue"),
        pendingAmount: document.getElementById("paymentsPendingAmount"),
        pendingCount: document.getElementById("paymentsPendingCount"),
        successfulCount: document.getElementById("paymentsSuccessfulCount"),
        failedCount: document.getElementById("paymentsFailedCount"),

        statusPaid: document.getElementById("statusPaidCount"),
        statusPending: document.getElementById("statusPendingCount"),
        statusReview: document.getElementById("statusReviewCount"),
        statusFailed: document.getElementById("statusFailedCount"),
        statusRefunded: document.getElementById("statusRefundedCount"),

        search: document.getElementById("paymentSearch"),
        statusFilter: document.getElementById("paymentStatusFilter"),
        dateFilter: document.getElementById("paymentDateFilter"),
        clearFilters: document.getElementById("clearPaymentFilters"),

        tableBody: document.getElementById("paymentsTableBody"),
        loading: document.getElementById("paymentsLoading"),
        empty: document.getElementById("paymentsEmpty"),
        transactionCount: document.getElementById("transactionsCount"),

        paginationInfo: document.getElementById("paymentsPaginationInfo"),
        previousPage: document.getElementById("paymentsPreviousPage"),
        nextPage: document.getElementById("paymentsNextPage"),
        currentPage: document.getElementById("paymentsCurrentPage"),

        refresh: document.getElementById("refreshPayments"),
        export: document.getElementById("exportPayments"),

        modal: document.getElementById("paymentDetailsModal"),
        modalContent: document.getElementById("paymentDetailsContent"),
        modalActions: document.getElementById("paymentModalActions"),
        closeModal: document.getElementById("closePaymentModal")
    };
}


/* =========================================================
   HELPERS
========================================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


function formatNumber(value) {
    return Number(value || 0).toLocaleString("en-US");
}


function formatCurrency(value) {
    return new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 2
    }).format(Number(value || 0));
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
        pending: "Pending",
        under_review: "Under Review",
        paid: "Paid",
        failed: "Failed",
        rejected: "Rejected",
        refunded: "Refunded",
        cancelled: "Cancelled"
    };

    return labels[status] || String(status || "Unknown");
}


function getStatusClass(status) {
    const classes = {
        pending: "pending",
        under_review: "review",
        paid: "paid",
        failed: "failed",
        rejected: "failed",
        refunded: "refunded",
        cancelled: "cancelled"
    };

    return classes[status] || "unknown";
}


function showFinanceToast(message, type = "success") {
    const toast = document.getElementById("adminToast");

    if (!toast) return;

    toast.textContent = message;
    toast.className = `admin-toast show ${type === "error" ? "error" : ""}`;

    clearTimeout(showFinanceToast.timeout);

    showFinanceToast.timeout = setTimeout(() => {
        toast.className = "admin-toast";
    }, 3500);
}


function setLoading(isLoading) {
    const elements = getElements();

    if (elements.refresh) {
        elements.refresh.disabled = isLoading;
        elements.refresh.style.opacity = isLoading ? ".6" : "1";
    }

    if (isLoading && elements.tableBody) {
        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    <div class="transactions-loading">
                        <span class="finance-loading-spinner"></span>
                        <p>Loading transactions...</p>
                    </div>
                </td>
            </tr>
        `;

        if (elements.empty) {
            elements.empty.hidden = true;
        }
    }
}


/* =========================================================
   DATE FILTER
========================================================= */

function getLocalDateRange(filter) {
    if (filter === "all") return null;

    const now = new Date();
    const start = new Date(now);

    start.setHours(0, 0, 0, 0);

    if (filter === "today") {
        const end = new Date(start);
        end.setDate(end.getDate() + 1);

        return {
            start: start.toISOString(),
            end: end.toISOString()
        };
    }

    if (filter === "7days") {
        start.setDate(start.getDate() - 6);

    } else if (filter === "30days") {
        start.setDate(start.getDate() - 29);

    } else if (filter === "month") {
        start.setDate(1);
    }

    return {
        start: start.toISOString(),
        end: null
    };
}


/* =========================================================
   DATABASE HELPERS
========================================================= */

async function getCount(configureQuery) {
    let query = supabase
        .from("payment_transactions")
        .select("id", {
            count: "exact",
            head: true
        });

    if (configureQuery) {
        query = configureQuery(query);
    }

    const { count, error } = await query;

    if (error) throw error;

    return count ?? 0;
}


async function getAmountTotal(statuses) {
    let total = 0;
    let from = 0;

    const chunkSize = 1000;

    while (true) {
        const to = from + chunkSize - 1;

        const { data, error } = await supabase
            .from("payment_transactions")
            .select("amount")
            .in("status", statuses)
            .order("created_at", { ascending: false })
            .range(from, to);

        if (error) throw error;

        for (const transaction of data || []) {
            total += Number(transaction.amount || 0);
        }

        if (!data || data.length < chunkSize) {
            break;
        }

        from += chunkSize;
    }

    return total;
}


/* =========================================================
   FINANCIAL SUMMARY
========================================================= */

async function loadSummary() {
    const elements = getElements();

    const [
        revenue,
        pendingAmount,
        paidCount,
        pendingCount,
        reviewCount,
        failedCount,
        rejectedCount,
        refundedCount
    ] = await Promise.all([
        getAmountTotal(["paid"]),
        getAmountTotal(["pending", "under_review"]),

        getCount(query => query.eq("status", "paid")),
        getCount(query => query.eq("status", "pending")),
        getCount(query => query.eq("status", "under_review")),
        getCount(query => query.eq("status", "failed")),
        getCount(query => query.eq("status", "rejected")),
        getCount(query => query.eq("status", "refunded"))
    ]);

    if (elements.totalRevenue) {
        elements.totalRevenue.textContent = formatCurrency(revenue);
    }

    if (elements.pendingAmount) {
        elements.pendingAmount.textContent = formatCurrency(pendingAmount);
    }

    if (elements.pendingCount) {
        elements.pendingCount.textContent =
            `${formatNumber(pendingCount + reviewCount)} payments awaiting review`;
    }

    if (elements.successfulCount) {
        elements.successfulCount.textContent = formatNumber(paidCount);
    }

    if (elements.failedCount) {
        elements.failedCount.textContent =
            formatNumber(failedCount + rejectedCount);
    }

    if (elements.statusPaid) {
        elements.statusPaid.textContent = formatNumber(paidCount);
    }

    if (elements.statusPending) {
        elements.statusPending.textContent = formatNumber(pendingCount);
    }

    if (elements.statusReview) {
        elements.statusReview.textContent = formatNumber(reviewCount);
    }

    if (elements.statusFailed) {
        elements.statusFailed.textContent =
            formatNumber(failedCount + rejectedCount);
    }

    if (elements.statusRefunded) {
        elements.statusRefunded.textContent = formatNumber(refundedCount);
    }
}


/* =========================================================
   TRANSACTION QUERY
========================================================= */

function buildTransactionsQuery(includeCount = true) {
    const elements = getElements();

    let query = supabase
        .from("payment_transactions")
        .select(
            "id, amount, status, created_at",
            includeCount ? { count: "exact" } : undefined
        )
        .order("created_at", { ascending: false });

    const status = elements.statusFilter?.value || "all";

    if (status !== "all") {
        query = query.eq("status", status);
    }

    const dateRange = getLocalDateRange(
        elements.dateFilter?.value || "all"
    );

    if (dateRange) {
        query = query.gte("created_at", dateRange.start);

        if (dateRange.end) {
            query = query.lt("created_at", dateRange.end);
        }
    }

    const search = elements.search?.value.trim() || "";

    if (search) {
        const uuidPattern =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(search)) {
            query = query.eq(
                "id",
                "00000000-0000-0000-0000-000000000000"
            );
        } else {
            query = query.eq("id", search);
        }
    }

    return query;
}


/* =========================================================
   TRANSACTION TABLE
========================================================= */

function renderTransactions(transactions) {
    const elements = getElements();

    if (!elements.tableBody) return;

    if (!transactions.length) {
        elements.tableBody.innerHTML = "";

        if (elements.empty) {
            elements.empty.hidden = false;
        }

        return;
    }

    if (elements.empty) {
        elements.empty.hidden = true;
    }

    elements.tableBody.innerHTML = transactions.map(transaction => {
        const id = escapeHTML(transaction.id);
        const amount = formatCurrency(transaction.amount);
        const status = escapeHTML(formatStatus(transaction.status));
        const statusClass = getStatusClass(transaction.status);
        const date = escapeHTML(formatDateTime(transaction.created_at));

        return `
            <tr>
                <td>
                    <span class="transaction-id" title="${id}">
                        ${id}
                    </span>
                </td>

                <td>
                    <strong class="transaction-amount">
                        ${escapeHTML(amount)}
                    </strong>
                </td>

                <td>
                    <span class="transaction-status ${statusClass}">
                        ${status}
                    </span>
                </td>

                <td>${date}</td>

                <td>
                    <button
                        type="button"
                        class="transaction-view-button"
                        data-transaction-id="${id}">
                        View Details
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    elements.tableBody
        .querySelectorAll("[data-transaction-id]")
        .forEach(button => {
            button.addEventListener("click", () => {
                const transaction = currentTransactions.find(
                    item => item.id === button.dataset.transactionId
                );

                if (transaction) {
                    openTransactionDetails(transaction);
                }
            });
        });
}


/* =========================================================
   LOAD TRANSACTIONS
========================================================= */

async function loadTransactions() {
    const elements = getElements();
    const requestId = ++activeRequest;

    setLoading(true);

    try {
        const from = (currentPage - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        const { data, count, error } = await buildTransactionsQuery()
            .range(from, to);

        if (error) throw error;

        /* Ignore outdated requests */
        if (requestId !== activeRequest) {
            return false;
        }

        currentTransactions = data || [];
        totalTransactions = count || 0;

        renderTransactions(currentTransactions);

        const totalPages = Math.max(
            1,
            Math.ceil(totalTransactions / PAGE_SIZE)
        );

        if (elements.transactionCount) {
            elements.transactionCount.textContent =
                `${formatNumber(totalTransactions)} Transactions`;
        }

        const firstItem = totalTransactions ? from + 1 : 0;

        const lastItem = Math.min(
            from + currentTransactions.length,
            totalTransactions
        );

        if (elements.paginationInfo) {
            elements.paginationInfo.textContent =
                `Showing ${formatNumber(firstItem)}–${formatNumber(lastItem)} of ${formatNumber(totalTransactions)} transactions`;
        }

        if (elements.currentPage) {
            elements.currentPage.textContent =
                `${currentPage} / ${totalPages}`;
        }

        if (elements.previousPage) {
            elements.previousPage.disabled = currentPage <= 1;
        }

        if (elements.nextPage) {
            elements.nextPage.disabled = currentPage >= totalPages;
        }

        return true;

    } catch (error) {
        if (requestId !== activeRequest) {
            return false;
        }

        console.error("Payments transactions:", error);

        currentTransactions = [];
        totalTransactions = 0;

        if (elements.tableBody) {
            elements.tableBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        <div class="transactions-loading">
                            <p>Unable to load transactions. Please try again.</p>
                        </div>
                    </td>
                </tr>
            `;
        }

        if (elements.empty) {
            elements.empty.hidden = true;
        }

        if (elements.transactionCount) {
            elements.transactionCount.textContent = "0 Transactions";
        }

        if (elements.paginationInfo) {
            elements.paginationInfo.textContent =
                "Unable to load transactions";
        }

        if (elements.currentPage) {
            elements.currentPage.textContent = "—";
        }

        if (elements.previousPage) {
            elements.previousPage.disabled = true;
        }

        if (elements.nextPage) {
            elements.nextPage.disabled = true;
        }

        showFinanceToast(
            "Unable to load payment transactions.",
            "error"
        );

        return false;

    } finally {
        if (requestId === activeRequest) {
            setLoading(false);
        }
    }
}


/* =========================================================
   TRANSACTION DETAILS
========================================================= */

function openTransactionDetails(transaction) {
    const elements = getElements();

    if (
        !elements.modal ||
        !elements.modalContent ||
        !elements.modalActions
    ) {
        return;
    }

    const statusClass = getStatusClass(transaction.status);

    elements.modalContent.innerHTML = `
        <div class="payment-detail-list">

            <div class="payment-detail-row">
                <span>Transaction ID</span>
                <strong class="payment-detail-id">
                    ${escapeHTML(transaction.id)}
                </strong>
            </div>

            <div class="payment-detail-row">
                <span>Amount</span>
                <strong>
                    ${escapeHTML(formatCurrency(transaction.amount))}
                </strong>
            </div>

            <div class="payment-detail-row">
                <span>Status</span>
                <strong>
                    <span class="transaction-status ${statusClass}">
                        ${escapeHTML(formatStatus(transaction.status))}
                    </span>
                </strong>
            </div>

            <div class="payment-detail-row">
                <span>Created At</span>
                <strong>
                    ${escapeHTML(formatDateTime(transaction.created_at))}
                </strong>
            </div>

        </div>
    `;

    /* No payment state-changing actions are exposed here */
    elements.modalActions.innerHTML = `
        <button
            type="button"
            class="payment-modal-dismiss"
            id="dismissPaymentDetails">
            Close
        </button>
    `;

    elements.modal.hidden = false;
    document.body.classList.add("payment-modal-open");

    document.getElementById("dismissPaymentDetails")
        ?.addEventListener("click", closeTransactionDetails);
}


function closeTransactionDetails() {
    const elements = getElements();

    if (elements.modal) {
        elements.modal.hidden = true;
    }

    document.body.classList.remove("payment-modal-open");
}


/* =========================================================
   FILTERS & PAGINATION
========================================================= */

function resetToFirstPage() {
    currentPage = 1;
}


function applyFilters() {
    resetToFirstPage();
    loadTransactions();
}


function clearFilters() {
    const elements = getElements();

    if (elements.search) {
        elements.search.value = "";
    }

    if (elements.statusFilter) {
        elements.statusFilter.value = "all";
    }

    if (elements.dateFilter) {
        elements.dateFilter.value = "all";
    }

    if (searchTimeout) {
        clearTimeout(searchTimeout);
        searchTimeout = null;
    }

    resetToFirstPage();
    loadTransactions();
}


/* =========================================================
   CSV EXPORT
   EXPORTS THE CURRENTLY LOADED PAGE
========================================================= */

function exportTransactions() {
    if (!currentTransactions.length) {
        showFinanceToast(
            "There are no transactions to export.",
            "error"
        );

        return;
    }

    const headers = [
        "Transaction ID",
        "Amount (EGP)",
        "Status",
        "Created At"
    ];

    const rows = currentTransactions.map(transaction => [
        transaction.id,
        transaction.amount ?? "",
        transaction.status ?? "",
        transaction.created_at ?? ""
    ]);

    const csv = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `carzawy-payments-page-${currentPage}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showFinanceToast("Current transaction page exported.");
}


/* =========================================================
   REFRESH
========================================================= */

async function refreshPayments() {
    const elements = getElements();

    if (elements.refresh) {
        elements.refresh.disabled = true;
    }

    try {
        const [summaryResult, transactionsResult] = await Promise.all([
            loadSummary(),
            loadTransactions()
        ]);

        if (transactionsResult === false) {
            throw new Error("Transactions could not be refreshed.");
        }

        showFinanceToast("Payments data refreshed.");

    } catch (error) {
        console.error("Payments refresh:", error);

        showFinanceToast(
            "Unable to refresh payment data.",
            "error"
        );

    } finally {
        if (elements.refresh) {
            elements.refresh.disabled = false;
            elements.refresh.style.opacity = "1";
        }
    }
}


/* =========================================================
   EVENTS
========================================================= */

function initializeEvents() {
    const elements = getElements();

    if (elements.search) {
        elements.search.addEventListener("input", () => {
            clearTimeout(searchTimeout);

            searchTimeout = setTimeout(() => {
                applyFilters();
            }, 400);
        });
    }

    elements.statusFilter?.addEventListener("change", applyFilters);
    elements.dateFilter?.addEventListener("change", applyFilters);

    elements.clearFilters?.addEventListener("click", clearFilters);

    elements.previousPage?.addEventListener("click", () => {
        if (currentPage <= 1) return;

        currentPage--;
        loadTransactions();
    });

    elements.nextPage?.addEventListener("click", () => {
        const totalPages = Math.ceil(totalTransactions / PAGE_SIZE);

        if (currentPage >= totalPages) return;

        currentPage++;
        loadTransactions();
    });

    elements.refresh?.addEventListener("click", refreshPayments);
    elements.export?.addEventListener("click", exportTransactions);

    elements.closeModal?.addEventListener(
        "click",
        closeTransactionDetails
    );

    elements.modal?.addEventListener("click", event => {
        if (event.target === elements.modal) {
            closeTransactionDetails();
        }
    });

    /*
       Attach the global Escape listener only once.
       It checks the currently mounted modal each time.
    */
    if (!documentEventsInitialized) {
        document.addEventListener("keydown", event => {
            const modal = document.getElementById(
                "paymentDetailsModal"
            );

            if (
                event.key === "Escape" &&
                modal &&
                !modal.hidden
            ) {
                closeTransactionDetails();
            }
        });

        documentEventsInitialized = true;
    }
}


/* =========================================================
   INITIALIZATION
========================================================= */

export async function init() {
    if (!supabase) {
        showFinanceToast(
            "Supabase connection is unavailable.",
            "error"
        );

        return;
    }

    /*
       No isInitialized guard here.
       The page can be mounted again after navigating away.
    */

    currentPage = 1;
    totalTransactions = 0;
    currentTransactions = [];

    initializeEvents();

    try {
        const [summaryResult, transactionsResult] = await Promise.all([
            loadSummary(),
            loadTransactions()
        ]);

        if (transactionsResult === false) {
            throw new Error("Unable to load payment transactions.");
        }

    } catch (error) {
        console.error("Payments initialization:", error);

        showFinanceToast(
            "Unable to initialize Payments Management.",
            "error"
        );
    }
}