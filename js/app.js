// Expense & Budget Visualizer — app logic

let transactions = [];
let chartInstance = null;
let spendLimit = 0;
let sortOrder = "default";

const STORAGE_KEY = "expense_transactions";
const LIMIT_KEY = "expense_limit";

const CATEGORY_COLORS = {
    Food: "#ff6b8a",
    Transport: "#3498db",
    Fun: "#f5c842"
};

// ── Storage ──────────────────────────────────────────────

function loadFromStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (e) { }
}

// ── Validation ───────────────────────────────────────────

function validateForm(name, amount) {
    if (!name || name.trim() === "") return "Item name is required.";
    const parsed = parseFloat(amount);
    if (amount === undefined || amount === null || amount === "" || isNaN(parsed) || parsed <= 0) {
        return "Amount must be a number greater than 0.";
    }
    return null;
}

// ── Mutations ────────────────────────────────────────────

function addTransaction(name, amount, category) {
    const error = validateForm(name, amount);
    const formError = document.getElementById("form-error");

    if (error) {
        if (formError) formError.textContent = error;
        return;
    }

    const id = (typeof crypto !== "undefined" && crypto.randomUUID)
        ? crypto.randomUUID()
        : Date.now().toString();

    transactions.push({ id, name: name.trim(), amount: parseFloat(amount), category });

    saveToStorage();
    renderAll();

    document.getElementById("item-name").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("category").selectedIndex = 0;
    if (formError) formError.textContent = "";
}

function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveToStorage();
    renderAll();
}

function renderAll() {
    renderList();
    renderBalance();
    renderChart();
}

// ── Sort ─────────────────────────────────────────────────

function getSortedTransactions() {
    const copy = [...transactions];
    if (sortOrder === "amount-asc") return copy.sort((a, b) => a.amount - b.amount);
    if (sortOrder === "amount-desc") return copy.sort((a, b) => b.amount - a.amount);
    if (sortOrder === "category") return copy.sort((a, b) => a.category.localeCompare(b.category));
    return copy.reverse(); // default: newest first
}

// ── Render ───────────────────────────────────────────────

function renderBalance() {
    const total = transactions.reduce((sum, t) => sum + t.amount, 0);
    const el = document.getElementById("balance-amount");
    if (!el) return;
    el.textContent = "$" + total.toFixed(2);

    // Highlight if over limit
    if (spendLimit > 0 && total > spendLimit) {
        el.classList.add("over-limit");
    } else {
        el.classList.remove("over-limit");
    }
}

function renderList() {
    const ul = document.getElementById("transaction-list");
    if (!ul) return;
    ul.innerHTML = "";

    const sorted = getSortedTransactions();

    if (sorted.length === 0) {
        const li = document.createElement("li");
        li.className = "empty-state";
        li.textContent = "No transactions yet.";
        ul.appendChild(li);
        return;
    }

    sorted.forEach(function (transaction) {
        const li = document.createElement("li");
        li.className = "transaction-item";

        // Highlight individual transaction if over limit
        if (spendLimit > 0 && transaction.amount > spendLimit) {
            li.classList.add("over-limit-item");
        }

        const nameSpan = document.createElement("span");
        nameSpan.className = "transaction-name";
        nameSpan.textContent = transaction.name;

        const amountSpan = document.createElement("span");
        amountSpan.className = "transaction-amount";
        amountSpan.textContent = "$" + transaction.amount.toFixed(2);

        const badge = document.createElement("span");
        badge.className = "category-badge";
        badge.textContent = transaction.category;
        badge.style.backgroundColor = CATEGORY_COLORS[transaction.category] || "#999";

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.setAttribute("aria-label", "Delete " + transaction.name);
        deleteBtn.addEventListener("click", function () { deleteTransaction(transaction.id); });

        li.appendChild(nameSpan);
        li.appendChild(amountSpan);
        li.appendChild(badge);
        li.appendChild(deleteBtn);
        ul.appendChild(li);
    });
}

function renderChart() {
    const canvas = document.getElementById("expense-chart");
    const emptyState = document.getElementById("chart-empty-state");
    const legendEl = document.getElementById("chart-legend");

    if (typeof Chart === "undefined" || transactions.length === 0) {
        if (canvas) canvas.style.display = "none";
        if (emptyState) emptyState.style.display = "block";
        if (legendEl) legendEl.innerHTML = "";
        if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
        return;
    }

    const totals = { Food: 0, Transport: 0, Fun: 0 };
    transactions.forEach(t => { if (totals[t.category] !== undefined) totals[t.category] += t.amount; });

    const labels = ["Food", "Transport", "Fun"];
    const colors = [CATEGORY_COLORS.Food, CATEGORY_COLORS.Transport, CATEGORY_COLORS.Fun];

    if (canvas) canvas.style.display = "block";
    if (emptyState) emptyState.style.display = "none";

    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }

    chartInstance = new Chart(canvas, {
        type: "pie",
        data: {
            labels,
            datasets: [{ data: [totals.Food, totals.Transport, totals.Fun], backgroundColor: colors, borderWidth: 2 }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } }
        }
    });

    // Render custom legend matching the picture style
    if (legendEl) {
        legendEl.innerHTML = "";
        labels.forEach((label, i) => {
            const li = document.createElement("li");
            const swatch = document.createElement("span");
            swatch.className = "legend-swatch";
            swatch.style.backgroundColor = colors[i];
            li.appendChild(swatch);
            li.appendChild(document.createTextNode(label));
            legendEl.appendChild(li);
        });
    }
}

// ── Dark / Light Mode ────────────────────────────────────

function initTheme() {
    const saved = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    updateThemeButton(saved);
}

function updateThemeButton(theme) {
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
}

function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    updateThemeButton(next);
}

// ── Init ─────────────────────────────────────────────────

function init() {
    transactions = loadFromStorage();
    spendLimit = parseFloat(localStorage.getItem(LIMIT_KEY)) || 0;

    const limitInput = document.getElementById("spend-limit");
    if (limitInput && spendLimit) limitInput.value = spendLimit;

    initTheme();
    renderAll();

    document.getElementById("add-transaction-form").addEventListener("submit", function (e) {
        e.preventDefault();
        const name = document.getElementById("item-name").value;
        const amount = document.getElementById("amount").value;
        const category = document.getElementById("category").value;

        // Save spend limit if set
        const limitVal = parseFloat(document.getElementById("spend-limit").value);
        if (!isNaN(limitVal) && limitVal >= 0) {
            spendLimit = limitVal;
            localStorage.setItem(LIMIT_KEY, spendLimit);
        }

        addTransaction(name, amount, category);
    });

    document.getElementById("sort-select").addEventListener("change", function () {
        sortOrder = this.value;
        renderList();
    });

    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
}

document.addEventListener("DOMContentLoaded", init);
