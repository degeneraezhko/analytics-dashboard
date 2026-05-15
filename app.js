// --- Demo Data ---
const TRANSACTIONS = [
  { id: 1001, client: "ООО Альфа", amount: 12500, status: "success", date: "2025-01-15" },
  { id: 1002, client: "ИП Смирнов", amount: 8300, status: "success", date: "2025-01-14" },
  { id: 1003, client: "TechCorp", amount: 45000, status: "pending", date: "2025-01-14" },
  { id: 1004, client: "Startup X", amount: 2200, status: "failed", date: "2025-01-13" },
  { id: 1005, client: "ООО Бета", amount: 15800, status: "success", date: "2025-01-13" },
  { id: 1006, client: "Иван К.", amount: 6700, status: "success", date: "2025-01-12" },
  { id: 1007, client: "DataLab", amount: 32000, status: "pending", date: "2025-01-12" },
  { id: 1008, client: "Мария П.", amount: 4100, status: "success", date: "2025-01-11" },
  { id: 1009, client: "CloudSoft", amount: 19500, status: "success", date: "2025-01-10" },
  { id: 1010, client: "ООО Гамма", amount: 7800, status: "failed", date: "2025-01-09" },
];

const REVENUE_DATA = {
  labels: ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"],
  values: [180, 220, 195, 280, 310, 290, 350, 380, 340, 420, 390, 450],
};

const CATEGORY_DATA = {
  labels: ["Боты", "API", "Парсинг", "Веб", "Скрипты"],
  values: [35, 25, 20, 12, 8],
};

const SOURCE_DATA = {
  labels: ["FL.ru", "Kwork", "Telegram", "Прямые", "Хабр"],
  values: [30, 25, 20, 15, 10],
};

// --- Theme-aware chart helpers ---
function getChartColors() {
  const isDark = document.documentElement.getAttribute("data-theme") !== "light";
  return {
    text: isDark ? "#888" : "#555",
    grid: isDark ? "#2a2a2a" : "#e0e0e0",
  };
}

function chartOptions(extra = {}) {
  const c = getChartColors();
  return {
    responsive: true,
    ...extra,
    plugins: {
      legend: { labels: { color: c.text, font: { size: 12 } } },
      ...(extra.plugins || {}),
    },
  };
}

function scaleOptions() {
  const c = getChartColors();
  return {
    x: { ticks: { color: c.text }, grid: { color: c.grid } },
    y: { ticks: { color: c.text }, grid: { color: c.grid } },
  };
}

// --- Charts ---
const revenueChart = new Chart(document.getElementById("revenueChart"), {
  type: "line",
  data: {
    labels: REVENUE_DATA.labels,
    datasets: [{
      label: "Доход (тыс. ₽)",
      data: REVENUE_DATA.values,
      borderColor: "#6c63ff",
      backgroundColor: "rgba(108, 99, 255, 0.1)",
      fill: true,
      tension: 0.4,
      pointRadius: 3,
    }],
  },
  options: { ...chartOptions(), scales: scaleOptions() },
});

const categoryChart = new Chart(document.getElementById("categoryChart"), {
  type: "doughnut",
  data: {
    labels: CATEGORY_DATA.labels,
    datasets: [{
      data: CATEGORY_DATA.values,
      backgroundColor: ["#6c63ff", "#4caf50", "#ff9800", "#f44336", "#9c27b0"],
    }],
  },
  options: chartOptions({ plugins: { legend: { position: "bottom", labels: { color: getChartColors().text, font: { size: 11 } } } } }),
});

const sourceChart = new Chart(document.getElementById("sourceChart"), {
  type: "bar",
  data: {
    labels: SOURCE_DATA.labels,
    datasets: [{
      label: "% заказов",
      data: SOURCE_DATA.values,
      backgroundColor: "#6c63ff",
      borderRadius: 4,
    }],
  },
  options: { ...chartOptions(), indexAxis: "y", scales: scaleOptions() },
});

function updateChartTheme() {
  const c = getChartColors();
  const scaleOpts = scaleOptions();

  [revenueChart, sourceChart].forEach((chart) => {
    chart.options.scales = scaleOpts;
    chart.options.plugins.legend.labels.color = c.text;
    chart.update();
  });
  categoryChart.options.plugins.legend.labels.color = c.text;
  categoryChart.update();
}

// --- Table ---
const tbody = document.querySelector("#dataTable tbody");
let sortKey = "id";
let sortDir = 1;
let currentData = [...TRANSACTIONS];

function renderTable(data) {
  currentData = data;
  tbody.innerHTML = data
    .map((t) => `<tr>
      <td>${t.id}</td>
      <td>${t.client}</td>
      <td>₽ ${t.amount.toLocaleString()}</td>
      <td><span class="status status--${t.status}">${
      t.status === "success" ? "Оплачен" : t.status === "pending" ? "В ожидании" : "Ошибка"
    }</span></td>
      <td>${t.date}</td>
    </tr>`)
    .join("");
}

function sortData(key) {
  if (sortKey === key) sortDir *= -1;
  else { sortKey = key; sortDir = 1; }
  const q = document.getElementById("tableSearch").value.toLowerCase();
  let base = TRANSACTIONS;
  if (q) base = base.filter((t) => t.client.toLowerCase().includes(q) || String(t.id).includes(q));
  const sorted = [...base].sort((a, b) => {
    if (typeof a[key] === "string") return a[key].localeCompare(b[key]) * sortDir;
    return (a[key] - b[key]) * sortDir;
  });
  renderTable(sorted);
}

document.querySelectorAll("[data-sort]").forEach((th) => {
  th.addEventListener("click", () => sortData(th.dataset.sort));
});

document.getElementById("tableSearch").addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase();
  const filtered = TRANSACTIONS.filter(
    (t) => t.client.toLowerCase().includes(q) || String(t.id).includes(q)
  );
  const sorted = [...filtered].sort((a, b) => {
    if (typeof a[sortKey] === "string") return a[sortKey].localeCompare(b[sortKey]) * sortDir;
    return (a[sortKey] - b[sortKey]) * sortDir;
  });
  renderTable(sorted);
});

renderTable(TRANSACTIONS);

// --- Theme ---
const themeBtn = document.getElementById("themeBtn");
const root = document.documentElement;

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  themeBtn.textContent = next === "dark" ? "🌙" : "☀️";
  localStorage.setItem("dash-theme", next);
  updateChartTheme();
});

const savedTheme = localStorage.getItem("dash-theme");
if (savedTheme) {
  root.setAttribute("data-theme", savedTheme);
  themeBtn.textContent = savedTheme === "dark" ? "🌙" : "☀️";
}

// --- Period filter ---
document.getElementById("periodFilter").addEventListener("change", (e) => {
  const days = e.target.value;
  const multiplier = days === "7" ? 0.3 : days === "30" ? 1 : 2.5;
  document.getElementById("kpiViews").textContent = Math.round(12450 * multiplier).toLocaleString();
  document.getElementById("kpiUsers").textContent = Math.round(3280 * multiplier).toLocaleString();
  document.getElementById("kpiRevenue").textContent = `₽ ${Math.round(284500 * multiplier).toLocaleString()}`;
  document.getElementById("kpiConversion").textContent = `${(3.2 * (days === "7" ? 0.8 : days === "30" ? 1 : 1.2)).toFixed(1)}%`;

  const scaled = REVENUE_DATA.values.map((v) => Math.round(v * multiplier));
  revenueChart.data.datasets[0].data = scaled;
  revenueChart.update();
});
