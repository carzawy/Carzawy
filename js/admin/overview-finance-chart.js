
/* =========================================================
   CARZAWY ADMIN
   REVENUE TREND — LAST 6 MONTHS
========================================================= */

(() => {
    "use strict";

    const supabase = window.supabaseClient;

    if (!supabase) {
        console.error("[Revenue Trend] Supabase client not found.");
        return;
    }

    let chart = null;
    let loading = false;

    const money = new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 0
    });

    function getMonthData() {
        const now = new Date();
        const months = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date(
                now.getFullYear(),
                now.getMonth() - i,
                1
            );

            months.push({
                year: date.getFullYear(),
                month: date.getMonth(),
                label: date.toLocaleDateString("en", {
                    month: "short",
                    year: "numeric"
                }),
                total: 0
            });
        }

        return months;
    }

    function renderSection() {
        const financeSection = document.querySelector(".finance-section");

        if (!financeSection || document.getElementById("revenueTrendSection")) {
            return;
        }

        const section = document.createElement("section");
        section.id = "revenueTrendSection";
        section.className = "revenue-trend-section";

        section.innerHTML = `
            <div class="revenue-trend-heading">
                <div>
                    <span class="finance-eyebrow">REVENUE ANALYTICS</span>
                    <h3>Revenue Trend</h3>
                    <p>Monthly revenue performance over the last 6 months.</p>
                </div>

                <button type="button" id="refreshRevenueTrend">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20 7v5h-5 M4 17v-5h5"/>
                        <path d="M5.5 9a7 7 0 0 1 12-2L20 12 M4 12l2.5 5a7 7 0 0 0 12-2"/>
                    </svg>
                    Refresh
                </button>
            </div>

            <div class="revenue-trend-chart-area" id="revenueTrendContent">
                <div class="finance-loading">
                    <span class="finance-spinner"></span>
                    <span>Loading revenue trend...</span>
                </div>
            </div>
        `;

        financeSection.insertAdjacentElement("afterend", section);

        document
            .getElementById("refreshRevenueTrend")
            ?.addEventListener("click", load);
    }

    function renderChart(months) {
        const container = document.getElementById("revenueTrendContent");

        if (!container) return;

        container.innerHTML = `
            <div class="revenue-chart-summary">
                <span>Total revenue across displayed months</span>
                <strong>${money.format(
                    months.reduce((sum, month) => sum + month.total, 0)
                )}</strong>
            </div>

            <div class="revenue-chart-canvas">
                <canvas id="revenueTrendCanvas"></canvas>
            </div>
        `;

        const canvas = document.getElementById("revenueTrendCanvas");

        if (typeof Chart === "undefined") {
            container.innerHTML = `
                <div class="finance-error">
                    Chart.js could not be loaded.
                </div>
            `;
            return;
        }

        if (chart) {
            chart.destroy();
            chart = null;
        }

        const isDark = document.documentElement.dataset.theme === "dark";
        const textColor = isDark ? "#B7C4C5" : "#697779";
        const gridColor = isDark
            ? "rgba(255,255,255,.07)"
            : "rgba(20,50,50,.08)";

        chart = new Chart(canvas, {
            type: "line",

            data: {
                labels: months.map(item => item.label),

                datasets: [{
                    label: "Revenue",
                    data: months.map(item => item.total),

                    borderColor: "#C29A2B",
                    backgroundColor: "rgba(194,154,43,.12)",
                    borderWidth: 3,

                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointBackgroundColor: "#C29A2B",
                    pointBorderColor: isDark ? "#192729" : "#FFFFFF",
                    pointBorderWidth: 2,

                    tension: 0.38,
                    fill: true
                }]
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
                        backgroundColor: isDark ? "#192729" : "#FFFFFF",
                        titleColor: isDark ? "#FFFFFF" : "#20292A",
                        bodyColor: textColor,
                        borderColor: gridColor,
                        borderWidth: 1,
                        padding: 12,

                        callbacks: {
                            label(context) {
                                return `Revenue: ${money.format(context.parsed.y)}`;
                            }
                        }
                    }
                },

                scales: {
                    x: {
                        grid: {
                            display: false
                        },

                        ticks: {
                            color: textColor,
                            font: {
                                family: "Manrope",
                                size: 11
                            }
                        },

                        border: {
                            display: false
                        }
                    },

                    y: {
                        beginAtZero: true,

                        grid: {
                            color: gridColor,
                            drawTicks: false
                        },

                        ticks: {
                            color: textColor,
                            padding: 12,

                            callback(value) {
                                return new Intl.NumberFormat("en", {
                                    notation: "compact",
                                    maximumFractionDigits: 1
                                }).format(value);
                            }
                        },

                        border: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    function renderError(error) {
        console.error("[Revenue Trend]", error);

        const container = document.getElementById("revenueTrendContent");

        if (!container) return;

        container.innerHTML = `
            <div class="finance-error">
                <span>Unable to load revenue trend.</span>
                <button type="button" id="retryRevenueTrend">
                    Try Again
                </button>
            </div>
        `;

        document
            .getElementById("retryRevenueTrend")
            ?.addEventListener("click", load);
    }

    async function load() {
        if (loading) return;

        loading = true;

        const container = document.getElementById("revenueTrendContent");

        if (container) {
            container.innerHTML = `
                <div class="finance-loading">
                    <span class="finance-spinner"></span>
                    <span>Loading revenue trend...</span>
                </div>
            `;
        }

        try {
            const months = getMonthData();
            const firstMonth = new Date(
                months[0].year,
                months[0].month,
                1
            );

            const nextMonth = new Date(
                new Date().getFullYear(),
                new Date().getMonth() + 1,
                1
            );

            const { data, error } = await supabase
                .from("payment_transactions")
                .select("amount, created_at")
                .eq("status", "paid")
                .gte("created_at", firstMonth.toISOString())
                .lt("created_at", nextMonth.toISOString());

            if (error) throw error;

            (data || []).forEach(transaction => {
                const date = new Date(transaction.created_at);

                const month = months.find(item =>
                    item.year === date.getFullYear() &&
                    item.month === date.getMonth()
                );

                if (month) {
                    month.total += Number(transaction.amount) || 0;
                }
            });

            renderChart(months);

        } catch (error) {
            renderError(error);
        } finally {
            loading = false;
        }
    }

    function initialize() {
        renderSection();

        if (document.getElementById("revenueTrendSection")) {
            load();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, {
            once: true
        });
    } else {
        initialize();
    }
})();