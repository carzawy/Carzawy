
/* =========================================================
   CARZAWY ADMIN
   FINANCIAL OVERVIEW — V1.0
========================================================= */

(() => {
    "use strict";

    const supabase = window.supabaseClient;

    if (!supabase) {
        console.error("[Financial Overview] Supabase client not found.");
        return;
    }

    const CURRENCY = new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 0
    });

    const NUMBER = new Intl.NumberFormat("en-EG");

    const state = {
        loading: false,
        mounted: false
    };

    function formatMoney(value) {
        return CURRENCY.format(Number(value) || 0);
    }

    function formatNumber(value) {
        return NUMBER.format(Number(value) || 0);
    }

    function getMonthRanges() {
        const now = new Date();

        const currentStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

        const nextStart = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            1
        );

        const previousStart = new Date(
            now.getFullYear(),
            now.getMonth() - 1,
            1
        );

        return {
            currentStart: currentStart.toISOString(),
            nextStart: nextStart.toISOString(),
            previousStart: previousStart.toISOString()
        };
    }

    async function getTransactions(start, end, statuses) {
        let query = supabase
            .from("payment_transactions")
            .select("amount, status, created_at");

        if (start) {
            query = query.gte("created_at", start);
        }

        if (end) {
            query = query.lt("created_at", end);
        }

        if (statuses?.length) {
            query = query.in("status", statuses);
        }

        const { data, error } = await query;

        if (error) {
            throw error;
        }

        return data || [];
    }

    function calculateTotals(transactions) {
        return transactions.reduce(
            (totals, transaction) => {
                totals.amount += Number(transaction.amount) || 0;
                totals.count += 1;

                return totals;
            },
            { amount: 0, count: 0 }
        );
    }

    function getChange(current, previous) {
        if (previous === 0) {
            return current > 0
                ? { value: null, label: "New revenue", positive: true }
                : { value: 0, label: "No change", positive: null };
        }

        const percentage = ((current - previous) / previous) * 100;

        return {
            value: percentage,
            label: `${Math.abs(percentage).toFixed(1)}% ${
                percentage >= 0 ? "increase" : "decrease"
            }`,
            positive: percentage >= 0
        };
    }



    function renderCard({
        title,
        value,
        description,
        icon,
        change,
        id
    }) {
        const changeClass = change?.positive === true
            ? "finance-change-positive"
            : change?.positive === false
                ? "finance-change-negative"
                : "finance-change-neutral";
    
        return `
            <article class="finance-card" id="${id}">
    
                <div class="finance-card-top">
    
                    <div class="finance-icon">
                        ${icon}
                    </div>
    
                    <span class="finance-change ${changeClass}">
                        ${change?.label || "No change"}
                    </span>
    
                </div>
    
                <div class="finance-card-content">
    
                    <span class="finance-card-label">${title}</span>
    
                    <strong class="finance-card-value">${value}</strong>
    
                    <span class="finance-card-description">
                        ${description}
                    </span>
    
                </div>
    
            </article>
        `;
    }        

    function renderLoading() {
        const container = document.getElementById("financeContent");

        if (!container) return;

        container.innerHTML = `
            <div class="finance-loading">
                <span class="finance-spinner"></span>
                <span>Loading financial data...</span>
            </div>
        `;
    }

    function renderError(error) {
        const container = document.getElementById("financeContent");

        if (!container) return;

        console.error("[Financial Overview]", error);

        container.innerHTML = `
            <div class="finance-error">
                <span>Unable to load financial data.</span>
                <button type="button" id="retryFinance">
                    Try Again
                </button>
            </div>
        `;

        document
            .getElementById("retryFinance")
            ?.addEventListener("click", load);
    }


    function renderData(currentPaid, previousPaid, pending) {
        const container = document.getElementById("financeContent");
    
        if (!container) return;
    
        const revenueChange = getChange(
            currentPaid.amount,
            previousPaid.amount
        );
    
        const icons = {
            revenue: `
                <svg viewBox="0 0 24 24">
                    <path d="M3 7h18v13H3z M3 10h18 M7 15h3"/>
                </svg>
            `,
            payments: `
                <svg viewBox="0 0 24 24">
                    <path d="M5 12l4 4L19 6"/>
                </svg>
            `,
            pending: `
                <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="M12 7v5l3 2"/>
                </svg>
            `,
            previous: `
                <svg viewBox="0 0 24 24">
                    <path d="M4 19V5 M4 19h17 M8 15l4-4 3 2 5-7"/>
                </svg>
            `
        };
    
        container.innerHTML = `
            <div class="finance-grid">
    
                ${renderCard({
                    id: "financeRevenue",
                    title: "Revenue This Month",
                    value: formatMoney(currentPaid.amount),
                    description: "Successfully collected payments",
                    icon: icons.revenue,
                    change: revenueChange
                })}
    
                ${renderCard({
                    id: "financePayments",
                    title: "Successful Payments",
                    value: formatNumber(currentPaid.count),
                    description: "Paid transactions this month",
                    icon: icons.payments,
                    change: {
                        label: "No change",
                        positive: null
                    }
                })}
    
                ${renderCard({
                    id: "financePending",
                    title: "Pending Amount",
                    value: formatMoney(pending.amount),
                    description: `${formatNumber(pending.count)} transactions awaiting payment review`,
                    icon: icons.pending,
                    change: {
                        label: "No change",
                        positive: null
                    }
                })}
    
                ${renderCard({
                    id: "financePrevious",
                    title: "Previous Month Revenue",
                    value: formatMoney(previousPaid.amount),
                    description: "Successfully collected payments",
                    icon: icons.previous,
                    change: {
                        label: "No change",
                        positive: null
                    }
                })}
    
            </div>
    
            <div class="finance-footer">
                <span>
                    <i class="fas fa-database"></i>
                    Data from payment transactions
                </span>
    
                <span id="financeLastUpdated">
                    Updated just now
                </span>
            </div>
        `;
    }    

    async function load() {
        if (state.loading) return;

        state.loading = true;
        renderLoading();

        try {
            const ranges = getMonthRanges();

            const [
                currentTransactions,
                previousTransactions,
                pendingTransactions
            ] = await Promise.all([
                getTransactions(
                    ranges.currentStart,
                    ranges.nextStart,
                    ["paid"]
                ),

                getTransactions(
                    ranges.previousStart,
                    ranges.currentStart,
                    ["paid"]
                ),

                getTransactions(
                    null,
                    null,
                    ["pending", "under_review"]
                )
            ]);

            const currentPaid = calculateTotals(currentTransactions);
            const previousPaid = calculateTotals(previousTransactions);
            const pending = calculateTotals(pendingTransactions);

            renderData(currentPaid, previousPaid, pending);

        } catch (error) {
            renderError(error);
        } finally {
            state.loading = false;
        }
    }

    function mount() {
        if (state.mounted) return;

        const overview = document.querySelector(".page-section");

        if (!overview || !document.querySelector(".overview-analytics")) {
            console.warn("[Financial Overview] Overview section not found.");
            return;
        }

        const section = document.createElement("section");

        section.className = "finance-section";

        section.innerHTML = `
            <div class="section-title-row finance-heading">
                <div>
                    <span class="finance-eyebrow">FINANCIAL PERFORMANCE</span>
                    <h2>Financial Overview</h2>
                    <p>Track collected revenue and outstanding payments.</p>
                </div>

                <button type="button" class="finance-refresh" id="refreshFinance">
                    <i class="fas fa-rotate"></i>
                    Refresh
                </button>
            </div>

            <div id="financeContent">
                <div class="finance-loading">
                    <span class="finance-spinner"></span>
                    <span>Loading financial data...</span>
                </div>
            </div>
        `;

        const growthSection = overview.querySelector(".growth-section");
        const analytics = overview.querySelector(".overview-analytics");

        if (growthSection) {
            growthSection.insertAdjacentElement("afterend", section);
        } else {
            analytics.insertAdjacentElement("afterend", section);
        }

        document
            .getElementById("refreshFinance")
            ?.addEventListener("click", load);

        state.mounted = true;
        load();
    }

    function initialize() {
        mount();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, {
            once: true
        });
    } else {
        initialize();
    }

    window.CarzawyFinancialOverview = { load };
})();