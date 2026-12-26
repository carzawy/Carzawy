
/* =========================================
   CARZAWY ADMIN DASHBOARD
   GROWTH METRICS
========================================= */

const supabase = window.supabaseClient;

const GrowthMetrics = (() => {
    "use strict";

    const DAY = 24 * 60 * 60 * 1000;

    const formatNumber = value =>
        new Intl.NumberFormat("en-US").format(value || 0);

    const formatCurrency = value =>
        new Intl.NumberFormat("en-EG", {
            style: "currency",
            currency: "EGP",
            maximumFractionDigits: 0
        }).format(value || 0);

    function getPeriodDates() {
        const now = new Date();

        const currentStart = new Date(now.getTime() - 30 * DAY);
        const previousStart = new Date(now.getTime() - 60 * DAY);

        return {
            currentStart: currentStart.toISOString(),
            previousStart: previousStart.toISOString(),
            currentEnd: now.toISOString()
        };
    }

    async function countRecords(table, start, end, filters = []) {
        let query = supabase
            .from(table)
            .select("id", { count: "exact", head: true })
            .gte("created_at", start)
            .lt("created_at", end);

        filters.forEach(filter => {
            query = query.eq(filter.column, filter.value);
        });

        const { count, error } = await query;

        if (error) {
            throw error;
        }

        return count || 0;
    }

    async function getRevenue(start, end) {
        const { data, error } = await supabase
            .from("payment_transactions")
            .select("amount")
            .eq("status", "paid")
            .gte("created_at", start)
            .lt("created_at", end);

        if (error) {
            throw error;
        }

        return (data || []).reduce((total, payment) => {
            return total + Number(payment.amount || 0);
        }, 0);
    }

    function calculateChange(current, previous) {
        if (previous === 0) {
            return current > 0 ? null : 0;
        }

        return ((current - previous) / previous) * 100;
    }

    function getChangeMarkup(current, previous) {
        const change = calculateChange(current, previous);

        if (change === null) {
            return `
                <span class="growth-change neutral">
                    New activity
                </span>
            `;
        }

        if (change === 0) {
            return `
                <span class="growth-change neutral">
                    No change
                </span>
            `;
        }

        const positive = change > 0;

        return `
            <span class="growth-change ${positive ? "positive" : "negative"}">
                <span>${positive ? "↑" : "↓"}</span>
                ${Math.abs(change).toFixed(1)}%
            </span>
        `;
    }

    function createMetricCard({
        title,
        value,
        previous,
        icon,
        color,
        description,
        currency = false
    }) {
        const formattedValue = currency
            ? formatCurrency(value)
            : formatNumber(value);

        return `
            <article class="growth-card">
                <div class="growth-card-top">
                    <span class="growth-icon ${color}">${icon}</span>
                    ${getChangeMarkup(value, previous)}
                </div>

                <span class="growth-label">${title}</span>

                <strong class="growth-value">${formattedValue}</strong>

                <span class="growth-description">
                    ${description}
                </span>
            </article>
        `;
    }

    function renderLoading() {
        const container = document.getElementById("growthMetricsGrid");

        if (!container) return;

        container.innerHTML = Array.from({ length: 4 }, () => `
            <div class="growth-card growth-skeleton">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `).join("");
    }

    function renderError(message) {
        const container = document.getElementById("growthMetricsGrid");

        if (!container) return;

        container.innerHTML = `
            <div class="growth-error">
                <strong>Unable to load growth metrics</strong>
                <p>${message}</p>
                <button type="button" id="retryGrowthMetrics">
                    Try Again
                </button>
            </div>
        `;

        document
            .getElementById("retryGrowthMetrics")
            ?.addEventListener("click", load);
    }

    function render(data) {
        const container = document.getElementById("growthMetricsGrid");

        if (!container) return;

        container.innerHTML = [
            createMetricCard({
                title: "New Users",
                value: data.users.current,
                previous: data.users.previous,
                icon: "♙",
                color: "teal",
                description: "Registered in the last 30 days"
            }),

            createMetricCard({
                title: "New Listings",
                value: data.listings.current,
                previous: data.listings.previous,
                icon: "🚘",
                color: "gold",
                description: "Created in the last 30 days"
            }),

            createMetricCard({
                title: "Published Listings",
                value: data.published.current,
                previous: data.published.previous,
                icon: "✓",
                color: "blue",
                description: "Published in the last 30 days"
            }),

            createMetricCard({
                title: "Revenue",
                value: data.revenue.current,
                previous: data.revenue.previous,
                icon: "₤",
                color: "purple",
                description: "Successful payments in the last 30 days",
                currency: true
            })
        ].join("");
    }

    async function load() {
        if (!supabase) {
            renderError("Supabase client is not available.");
            return;
        }

        renderLoading();

        try {
            const dates = getPeriodDates();

            const [
                usersCurrent,
                usersPrevious,
                listingsCurrent,
                listingsPrevious,
                publishedCurrent,
                publishedPrevious,
                revenueCurrent,
                revenuePrevious
            ] = await Promise.all([
                countRecords(
                    "profiles",
                    dates.currentStart,
                    dates.currentEnd
                ),

                countRecords(
                    "profiles",
                    dates.previousStart,
                    dates.currentStart
                ),

                countRecords(
                    "listings",
                    dates.currentStart,
                    dates.currentEnd
                ),

                countRecords(
                    "listings",
                    dates.previousStart,
                    dates.currentStart
                ),

                countRecords(
                    "listings",
                    dates.currentStart,
                    dates.currentEnd,
                    [{ column: "status", value: "published" }]
                ),

                countRecords(
                    "listings",
                    dates.previousStart,
                    dates.currentStart,
                    [{ column: "status", value: "published" }]
                ),

                getRevenue(
                    dates.currentStart,
                    dates.currentEnd
                ),

                getRevenue(
                    dates.previousStart,
                    dates.currentStart
                )
            ]);

            render({
                users: {
                    current: usersCurrent,
                    previous: usersPrevious
                },
                listings: {
                    current: listingsCurrent,
                    previous: listingsPrevious
                },
                published: {
                    current: publishedCurrent,
                    previous: publishedPrevious
                },
                revenue: {
                    current: revenueCurrent,
                    previous: revenuePrevious
                }
            });

        } catch (error) {
            console.error("[Growth Metrics]", error);

            renderError(
                "Please check the database permissions and try again."
            );
        }
    }

    function mount() {
        const overview = document
            .getElementById("statUsers")
            ?.closest(".page-section");

        if (!overview || document.getElementById("growthMetricsSection")) {
            return;
        }

        const chartSection = overview.querySelector(".overview-analytics");

        if (!chartSection) {
            console.error(
                "[Growth Metrics] Overview analytics section was not found."
            );
            return;
        }

        const section = document.createElement("section");

        section.id = "growthMetricsSection";
        section.className = "growth-section";

        section.innerHTML = `
            <div class="section-title-row">
                <div>
                    <h2>Growth Metrics</h2>
                    <p>Platform performance over the last 30 days.</p>
                </div>

                <button
                    type="button"
                    class="refresh-button"
                    id="refreshGrowthMetrics"
                >
                    <span>↻</span>
                    Refresh
                </button>
            </div>

            <div class="growth-grid" id="growthMetricsGrid">
                <div class="growth-card growth-skeleton">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;

        chartSection.insertAdjacentElement("afterend", section);

        document
            .getElementById("refreshGrowthMetrics")
            ?.addEventListener("click", load);

        load();
    }

    return {
        mount,
        load
    };
})();

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", GrowthMetrics.mount);
} else {
    GrowthMetrics.mount();
}