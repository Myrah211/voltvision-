// ==========================================
// VOLTVISION - DASHBOARD APPLICATION
// ==========================================

// Default appliance data
const defaultAppliances = [
    {
        id: 1,
        name: "Air Conditioner",
        category: "Cooling",
        icon: "fa-snowflake",
        watts: 1500,
        quantity: 1,
        hours: 5,
        isOn: true,
        energy: 5.18
    },
    {
        id: 2,
        name: "Ceiling Fan",
        category: "Cooling",
        icon: "fa-fan",
        watts: 75,
        quantity: 2,
        hours: 8,
        isOn: true,
        energy: 0.78
    },
    {
        id: 3,
        name: "LED Bulbs",
        category: "Lighting",
        icon: "fa-lightbulb",
        watts: 10,
        quantity: 4,
        hours: 6,
        isOn: true,
        energy: 0.16
    },
    {
        id: 4,
        name: "Television",
        category: "Entertainment",
        icon: "fa-tv",
        watts: 100,
        quantity: 1,
        hours: 4,
        isOn: false,
        energy: 0.20
    },
    {
        id: 5,
        name: "Refrigerator",
        category: "Kitchen",
        icon: "fa-refrigerator",
        watts: 200,
        quantity: 1,
        hours: 24,
        isOn: true,
        energy: 2.28
    }
];


// ==========================================
// APPLICATION STATE
// ==========================================

const STORAGE_KEY = "voltvision_dashboard_data";

let appliances = loadAppliances();
let tariff = 65; // Example tariff in PKR per kWh
let simulationRunning = true;
let simulationTimer = null;

let energyHistory = [];
let timeLabels = [];


// ==========================================
// STORAGE
// ==========================================

function loadAppliances() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        return saved
            ? JSON.parse(saved)
            : structuredClone(defaultAppliances);

    } catch (error) {
        console.error("Could not load saved appliances:", error);
        return structuredClone(defaultAppliances);
    }
}

function saveAppliances() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(appliances)
    );
}


// ==========================================
// CALCULATIONS
// ==========================================

// Daily energy = Watts × Quantity × Hours / 1000
function calculateDailyEnergy(appliance) {
    return (
        appliance.watts *
        appliance.quantity *
        appliance.hours
    ) / 1000;
}

// Current power consumption
function calculateCurrentPower() {
    return appliances.reduce((total, appliance) => {
        if (!appliance.isOn) return total;

        return total + (
            appliance.watts * appliance.quantity
        );
    }, 0);
}

// Total accumulated energy
function calculateTotalEnergy() {
    return appliances.reduce((total, appliance) => {
        return total + appliance.energy;
    }, 0);
}

// Projected daily energy
function calculateProjectedDailyEnergy() {
    return appliances.reduce((total, appliance) => {
        return total + calculateDailyEnergy(appliance);
    }, 0);
}


// ==========================================
// DATE AND CLOCK
// ==========================================

function updateDate() {
    const dateElement = document.getElementById("currentDate");

    dateElement.textContent = new Date().toLocaleDateString(
        "en-PK",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}


// ==========================================
// DASHBOARD KPI CARDS
// ==========================================

function updateDashboard() {

    const totalEnergy = calculateTotalEnergy();
    const dailyProjection = calculateProjectedDailyEnergy();
    const monthlyEnergy = dailyProjection * 30;
    const currentPower = calculateCurrentPower();

    const activeCount = appliances.filter(
        appliance => appliance.isOn
    ).length;

    const totalCost = totalEnergy * tariff;

    document.getElementById("todayEnergy").textContent =
        totalEnergy.toFixed(2);

    document.getElementById("todayCost").textContent =
        totalCost.toLocaleString("en-PK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    document.getElementById("monthlyEnergy").textContent =
        monthlyEnergy.toFixed(2);

    document.getElementById("activeAppliances").textContent =
        activeCount;

    document.getElementById("totalAppliances").textContent =
        appliances.length;

    document.getElementById("liveWatts").textContent =
        currentPower.toFixed(0) + " W";

    document.getElementById("powerReading").textContent =
        currentPower.toFixed(0);

    const percentage = Math.min(
        (currentPower / 3000) * 100,
        100
    );

    document.getElementById("powerProgress").style.width =
        percentage + "%";

    updateInsight();
}


// ==========================================
// APPLIANCE LIST
// ==========================================

function renderAppliances(searchTerm = "") {

    const container = document.getElementById("applianceList");

    container.innerHTML = "";

    const filtered = appliances.filter(appliance =>
        appliance.name.toLowerCase().includes(
            searchTerm.toLowerCase()
        )
    );

    if (filtered.length === 0) {
        container.innerHTML =
            `<p class="empty-message">No appliances found.</p>`;
        return;
    }

    filtered.forEach(appliance => {

        const currentPower = appliance.isOn
            ? appliance.watts * appliance.quantity
            : 0;

        const row = document.createElement("div");

        row.className = "appliance-row";

        row.innerHTML = `
            <div class="appliance-symbol">
                <i class="fa-solid ${appliance.icon}"></i>
            </div>

            <div class="appliance-info">
                <strong>${escapeHTML(appliance.name)}</strong>
                <span>${escapeHTML(appliance.category)} ·
                    ${appliance.quantity} unit(s)</span>
            </div>

            <div class="appliance-power">
                <strong>${currentPower} W</strong>
                <span>${appliance.isOn ? "Running" : "Switched off"}</span>
            </div>

            <button
                class="toggle ${appliance.isOn ? "on" : ""}"
                data-id="${appliance.id}"
                aria-label="Toggle ${escapeHTML(appliance.name)}"
                aria-pressed="${appliance.isOn}">
            </button>
        `;

        container.appendChild(row);
    });

    // Attach toggle events
    container.querySelectorAll(".toggle").forEach(button => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.id);

            const appliance = appliances.find(
                item => item.id === id
            );

            appliance.isOn = !appliance.isOn;

            if (!appliance.isOn) {
                // Power is zero when switched off.
            }

            saveAppliances();
            renderAppliances(
                document.getElementById("applianceSearch").value
            );
            updateDashboard();
            updateCharts();
        });
    });
}


// Escape text before inserting appliance names into HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// ==========================================
// ENERGY INSIGHT
// ==========================================

function updateInsight() {

    const highest = appliances.reduce((a, b) => {
        return calculateDailyEnergy(a) >
               calculateDailyEnergy(b) ? a : b;
    });

    const activeCount = appliances.filter(
        appliance => appliance.isOn
    ).length;

    const title = document.getElementById("insightTitle");
    const message = document.getElementById("insightText");

    if (activeCount === 0) {
        title.textContent = "No active appliances";
        message.textContent =
            "All appliances are switched off. Your current simulated power demand is zero.";
        return;
    }

    title.textContent = "Highest energy consumer";

    message.textContent =
        `${highest.name} has the highest estimated daily consumption ` +
        `at ${calculateDailyEnergy(highest).toFixed(2)} kWh. ` +
        `Review its operating hours to identify possible savings.`;
}


// ==========================================
// CHART CONFIGURATION
// ==========================================

let energyChart;
let distributionChart;

const chartColors = [
    "#18c7a1",
    "#9b8afb",
    "#55a7f5",
    "#f4a65a",
    "#f16f79"
];

function getChartTextColor() {
    return getComputedStyle(document.body)
        .getPropertyValue("--muted").trim() || "#8da0b8";
}

function getChartGridColor() {
    return getComputedStyle(document.body)
        .getPropertyValue("--border").trim() || "#24344a";
}


// ==========================================
// LINE CHART
// ==========================================

function createEnergyChart() {

    const context = document
        .getElementById("energyChart")
        .getContext("2d");

    energyChart = new Chart(context, {

        type: "line",

        data: {
            labels: timeLabels,

            datasets: [{
                label: "Power Consumption",
                data: energyHistory,

                borderColor: "#18c7a1",
                backgroundColor: "rgba(24, 199, 161, 0.12)",

                fill: true,
                tension: 0.4,

                borderWidth: 2.5,

                pointRadius: 2,
                pointHoverRadius: 6,

                pointBackgroundColor: "#18c7a1"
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
                    backgroundColor: "#172438",
                    titleColor: "#ffffff",
                    bodyColor: "#ffffff",
                    padding: 12
                }
            },

            scales: {

                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: getChartTextColor(),
                        maxTicksLimit: 7
                    }
                },

                y: {
                    beginAtZero: true,

                    grid: {
                        color: getChartGridColor()
                    },

                    ticks: {
                        color: getChartTextColor(),
                        callback: value => value + " W"
                    }
                }
            }
        }
    });
}


// ==========================================
// DOUGHNUT CHART
// ==========================================

function createDistributionChart() {

    const context = document
        .getElementById("distributionChart")
        .getContext("2d");

    distributionChart = new Chart(context, {

        type: "doughnut",

        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: chartColors,
                borderWidth: 0,
                hoverOffset: 7
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            cutout: "72%",

            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}


// ==========================================
// UPDATE CHARTS
// ==========================================

function updateCharts() {

    if (!energyChart || !distributionChart) return;

    const activePower = calculateCurrentPower();

    // Update energy trend
    const currentTime = new Date().toLocaleTimeString(
        "en-PK",
        {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        }
    );

    energyHistory.push(activePower);
    timeLabels.push(currentTime);

    // Keep only last 12 readings
    if (energyHistory.length > 12) {
        energyHistory.shift();
        timeLabels.shift();
    }

    energyChart.update("none");

    // Update appliance distribution
    const labels = appliances.map(
        appliance => appliance.name
    );

    const values = appliances.map(
        appliance => calculateDailyEnergy(appliance)
    );

    distributionChart.data.labels = labels;
    distributionChart.data.datasets[0].data = values;

    distributionChart.update("none");

    renderLegend(labels);
}


// ==========================================
// CUSTOM CHART LEGEND
// ==========================================

function renderLegend(labels) {

    const legend = document.getElementById(
        "distributionLegend"
    );

    legend.innerHTML = "";

    labels.forEach((label, index) => {

        const item = document.createElement("div");

        item.className = "legend-item";

        const dot = document.createElement("span");
        dot.className = "legend-dot";
        dot.style.backgroundColor =
            chartColors[index % chartColors.length];

        const name = document.createElement("span");
        name.textContent = label;

        item.append(dot, name);
        legend.appendChild(item);
    });
}


// ==========================================
// SIMULATION ENGINE
// ==========================================

function simulationTick() {

    appliances.forEach(appliance => {

        if (!appliance.isOn) return;

        const nominalPower =
            appliance.watts * appliance.quantity;

        // Simulated variation around rated power
        const variation = 0.95 + Math.random() * 0.10;

        const actualPower = nominalPower * variation;

        // Energy increment for one simulated second
        const energyIncrement =
            (actualPower / 1000) / 3600;

        appliance.energy += energyIncrement;
    });

    saveAppliances();

    updateDashboard();
    renderAppliances(
        document.getElementById("applianceSearch").value
    );
    updateCharts();
}


function startSimulation() {

    if (simulationTimer) {
        clearInterval(simulationTimer);
    }

    simulationRunning = true;

    simulationTimer = setInterval(
        simulationTick,
        1000
    );

    document.getElementById("simulationText").textContent =
        "Pause Simulation";

    document.getElementById("simulationIcon").className =
        "fa-solid fa-pause";

    document.getElementById("headerStatus").textContent =
        "SIMULATION LIVE";

    document.getElementById("sidebarStatus").textContent =
        "Simulation running";
}


function pauseSimulation() {

    simulationRunning = false;

    if (simulationTimer) {
        clearInterval(simulationTimer);
        simulationTimer = null;
    }

    document.getElementById("simulationText").textContent =
        "Start Simulation";

    document.getElementById("simulationIcon").className =
        "fa-solid fa-play";

    document.getElementById("headerStatus").textContent =
        "SIMULATION PAUSED";

    document.getElementById("sidebarStatus").textContent =
        "Simulation paused";
}


function toggleSimulation() {

    if (simulationRunning) {
        pauseSimulation();
    } else {
        startSimulation();
    }
}


// ==========================================
// RESET SIMULATION
// ==========================================

function resetSimulation() {

    const confirmed = confirm(
        "Reset appliance readings to their default values?"
    );

    if (!confirmed) return;

    appliances = structuredClone(defaultAppliances);

    energyHistory = [];
    timeLabels = [];

    saveAppliances();

    updateDashboard();
    renderAppliances();
    updateCharts();
}


// ==========================================
// DARK / LIGHT THEME
// ==========================================

function initializeTheme() {

    const savedTheme = localStorage.getItem(
        "voltvision_theme"
    );

    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
    }

    updateThemeIcon();
}


function toggleTheme() {

    document.body.classList.toggle("light-theme");

    const isLight = document.body.classList.contains(
        "light-theme"
    );

    localStorage.setItem(
        "voltvision_theme",
        isLight ? "light" : "dark"
    );

    updateThemeIcon();

    if (energyChart && distributionChart) {
        energyChart.options.scales.x.ticks.color =
            getChartTextColor();

        energyChart.options.scales.y.ticks.color =
            getChartTextColor();

        energyChart.options.scales.y.grid.color =
            getChartGridColor();

        energyChart.update();
        distributionChart.update();
    }
}


function updateThemeIcon() {

    const button = document.getElementById("themeButton");
    const icon = button.querySelector("i");

    const isLight = document.body.classList.contains(
        "light-theme"
    );

    icon.className = isLight
        ? "fa-solid fa-sun"
        : "fa-solid fa-moon";
}


// ==========================================
// SEARCH APPLIANCES
// ==========================================

document.getElementById("applianceSearch")
    .addEventListener("input", event => {

        renderAppliances(event.target.value);
    });


// ==========================================
// EVENT LISTENERS
// ==========================================

document.getElementById("simulationButton")
    .addEventListener("click", toggleSimulation);

document.getElementById("resetButton")
    .addEventListener("click", resetSimulation);

document.getElementById("themeButton")
    .addEventListener("click", toggleTheme);


// Mobile sidebar
document.getElementById("menuButton")
    .addEventListener("click", () => {

        document.getElementById("sidebar")
            .classList.toggle("open");
    });


// Close mobile sidebar when a page link is clicked
document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", () => {
        document.getElementById("sidebar")
            .classList.remove("open");
    });
});


// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

function initializeDashboard() {

    initializeTheme();

    updateDate();

    renderAppliances();

    updateDashboard();

    createEnergyChart();

    createDistributionChart();

    updateCharts();

    startSimulation();
}

document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard
);