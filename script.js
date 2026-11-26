
// ==================================
// MONEY FLOW - MONEY MANAGEMENT
// ==================================

// Format mata uang Rupiah
const rupiah = angka => new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
}).format(angka);

// Data profil dan persentase anggaran
const profiles = {
    pelajar: {
        info: "Anggaran untuk pelajar yang mengandalkan uang jajan.",
        budgets: {
            "Tabungan": 20,
            "Dana Darurat": 10,
            "Kebutuhan Sekolah": 25,
            "Jajan dan Transportasi": 45
        }
    },

    mahasiswa: {
        info: "Anggaran untuk mahasiswa dengan kebutuhan kuliah dan pribadi.",
        budgets: {
            "Tabungan": 20,
            "Dana Darurat": 10,
            "Kebutuhan Kuliah": 20,
            "Makan dan Transportasi": 40,
            "Hiburan": 10
        }
    },

    pekerja: {
        info: "Anggaran untuk pekerja dengan pemasukan bulanan.",
        budgets: {
            "Tabungan": 20,
            "Dana Darurat": 15,
            "Kebutuhan Pribadi": 40,
            "Sosial dan Hiburan": 10,
            "Pengembangan Diri": 15
        }
    },

    keluarga: {
        info: "Anggaran untuk keluarga dan kebutuhan rumah tangga.",
        budgets: {
            "Tabungan": 15,
            "Dana Darurat": 10,
            "Kebutuhan Rumah Tangga": 45,
            "Pendidikan": 15,
            "Transportasi": 10,
            "Lain-lain": 5
        }
    },

    freelancer: {
        info: "Anggaran untuk freelancer dengan pemasukan yang dapat berubah.",
        budgets: {
            "Tabungan": 20,
            "Dana Darurat": 20,
            "Kebutuhan Pribadi": 35,
            "Biaya Kerja": 15,
            "Hiburan": 10
        }
    }
};

// Warna kategori anggaran
const colors = [
    "#2563eb",
    "#16a34a",
    "#9333ea",
    "#eab308",
    "#f97316",
    "#ec4899"
];

// Mengambil data tersimpan
function loadData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        return fallback;
    }
}

let expenses = loadData("mf_expenses", []);
let income = Number(loadData("mf_income", 0));
let selectedProfile = loadData("mf_profile", "pelajar");
let savingTarget = Number(loadData("mf_target", 0));
let currentSaving = Number(loadData("mf_saving", 0));

// Elemen HTML
const profileInput = document.getElementById("profile");
const incomeInput = document.getElementById("income");
const budgetList = document.getElementById("budgetList");
const categoryInput = document.getElementById("expenseCategory");

// Mengambil anggaran profil
function getBudgets() {
    return profiles[selectedProfile].budgets;
}

// Menampilkan informasi profil
function showProfile() {
    document.getElementById("profileInfo").textContent =
        profiles[selectedProfile].info;
}

// Membuat pilihan kategori pengeluaran
function updateCategories() {
    categoryInput.innerHTML = "";

    Object.keys(getBudgets()).forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryInput.appendChild(option);
    });
}

// Menghitung total pengeluaran
function getTotalExpense() {
    return expenses.reduce(
        (total, item) => total + item.amount, 0
    );
}

// Menghitung pengeluaran berdasarkan kategori
function getCategoryExpense(category) {
    return expenses
        .filter(item => item.category === category)
        .reduce((total, item) => total + item.amount, 0);
}

// Memperbarui dashboard
function updateDashboard() {
    const totalExpense = getTotalExpense();
    const remaining = income - totalExpense;
    const savingBudget = income *
        (getBudgets()["Tabungan"] || 0) / 100;

    document.getElementById("totalIncome").textContent =
        rupiah(income);

    document.getElementById("totalExpense").textContent =
        rupiah(totalExpense);

    document.getElementById("remaining").textContent =
        rupiah(remaining);

    document.getElementById("savingBudget").textContent =
        rupiah(savingBudget);

    document.getElementById("remaining").style.color =
        remaining < 0 ? "#dc2626" : "#16a34a";
}

// Menampilkan anggaran
function updateBudget() {
    budgetList.innerHTML = "";

    const budgets = getBudgets();

    Object.entries(budgets).forEach(([category, percent], index) => {
        const budgetAmount = income * percent / 100;
        const spent = getCategoryExpense(category);
        const progress = budgetAmount > 0
            ? Math.min((spent / budgetAmount) * 100, 100)
            : 0;

        const item = document.createElement("div");
        item.className = "budget-item";

        const heading = document.createElement("div");
        heading.className = "budget-heading";

        const name = document.createElement("span");
        name.textContent = category + " (" + percent + "%)";

        const amount = document.createElement("strong");
        amount.textContent = rupiah(budgetAmount);

        heading.append(name, amount);

        const track = document.createElement("div");
        track.className = "progress-track";

        const bar = document.createElement("div");
        bar.style.width = progress + "%";
        bar.style.background = colors[index % colors.length];

        if (spent > budgetAmount && budgetAmount > 0) {
            bar.style.background = "#dc2626";
        }

        track.appendChild(bar);

        const note = document.createElement("p");
        note.className = "budget-note";
        note.textContent =
            "Terpakai: " + rupiah(spent) +
            " dari " + rupiah(budgetAmount);

        item.append(heading, track, note);
        budgetList.appendChild(item);
    });
}

// Menampilkan riwayat pengeluaran
function updateHistory() {
    const history = document.getElementById("expenseHistory");
    history.innerHTML = "";

    if (expenses.length === 0) {
        history.textContent = "Belum ada pengeluaran.";
        history.className = "history muted";
        return;
    }

    history.className = "history";

    expenses.forEach(item => {
        const row = document.createElement("div");
        row.className = "history-item";

        const description = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = item.name;

        const category = document.createElement("small");
        category.textContent = item.category + " • " + item.date;

        description.append(name, category);

        const right = document.createElement("div");

        const amount = document.createElement("span");
        amount.className = "amount";
        amount.textContent = "- " + rupiah(item.amount);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Hapus";

        deleteButton.addEventListener("click", () => {
            expenses = expenses.filter(expense =>
                expense.id !== item.id
            );

            saveAll();
            renderAll();
        });

        right.append(amount, deleteButton);
        row.append(description, right);
        history.appendChild(row);
    });
}

// Mengatur target tabungan
function updateSavingDisplay() {
    const percent = savingTarget > 0
        ? Math.min((currentSaving / savingTarget) * 100, 100)
        : 0;

    document.getElementById("savingPercent").textContent =
        Math.round(percent) + "%";

    document.getElementById("savingProgress").style.width =
        percent + "%";

    let message = "Mulai buat target tabunganmu!";

    if (savingTarget > 0) {
        if (currentSaving >= savingTarget) {
            message = "Selamat! Target tabunganmu sudah tercapai.";
        } else {
            message = "Kurang " +
                rupiah(savingTarget - currentSaving) +
                " lagi untuk mencapai target.";
        }
    }

    document.getElementById("savingMessage").textContent = message;
}

// Menyimpan data
function saveAll() {
    localStorage.setItem("mf_expenses", JSON.stringify(expenses));
    localStorage.setItem("mf_income", JSON.stringify(income));
    localStorage.setItem("mf_profile", JSON.stringify(selectedProfile));
    localStorage.setItem("mf_target", JSON.stringify(savingTarget));
    localStorage.setItem("mf_saving", JSON.stringify(currentSaving));
}

// Memperbarui semua tampilan
function renderAll() {
    showProfile();
    updateCategories();
    updateDashboard();
    updateBudget();
    updateHistory();
    updateSavingDisplay();
}

// Menyimpan pengaturan pemasukan
document.getElementById("saveBudget").addEventListener("click", () => {
    const newIncome = Number(incomeInput.value);

    if (!Number.isFinite(newIncome) || newIncome <= 0) {
        alert("Masukkan pemasukan yang benar!");
        return;
    }

    income = newIncome;
    selectedProfile = profileInput.value;

    saveAll();
    renderAll();

    alert("Pengaturan keuangan berhasil disimpan!");
});

// Mengubah profil
profileInput.addEventListener("change", () => {
    selectedProfile = profileInput.value;
    renderAll();
});

// Menambahkan pengeluaran
document.getElementById("expenseForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("expenseName").value.trim();
    const category = categoryInput.value;
    const amount = Number(
        document.getElementById("expenseAmount").value
    );

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Masukkan nama dan jumlah pengeluaran yang benar!");
        return;
    }

    if (amount > income - getTotalExpense()) {
        if (!confirm("Pengeluaran ini melebihi sisa uang. Tetap catat?")) {
            return;
        }
    }

    expenses.unshift({
        id: Date.now() + Math.random(),
        name: name,
        category: category,
        amount: amount,
        date: new Date().toLocaleDateString("id-ID")
    });

    saveAll();
    renderAll();

    document.getElementById("expenseForm").reset();
});

// Memperbarui target tabungan
document.getElementById("updateSaving").addEventListener("click", () => {
    const target = Number(
        document.getElementById("savingTarget").value
    );

    const current = Number(
        document.getElementById("currentSaving").value
    );

    if (!Number.isFinite(target) || !Number.isFinite(current) ||
        target <= 0 || current < 0) {
        alert("Masukkan target dan tabungan saat ini dengan benar!");
        return;
    }

    savingTarget = target;
    currentSaving = current;

    saveAll();
    updateSavingDisplay();

    alert("Target tabungan berhasil diperbarui!");
});

// Tips keuangan berdasarkan profil
const tips = {
    pelajar: "Sisihkan sebagian uang jajan sebelum membeli sesuatu. Bedakan kebutuhan sekolah dan keinginan pribadi.",
    mahasiswa: "Catat pengeluaran makan, transportasi, dan kebutuhan kuliah agar uang bulanan tidak cepat habis.",
    pekerja: "Prioritaskan kebutuhan pokok dan dana darurat sebelum menggunakan uang untuk hiburan.",
    keluarga: "Buat anggaran rumah tangga dan catat pengeluaran rutin agar kebutuhan keluarga tetap terencana.",
    freelancer: "Karena penghasilan bisa berubah, siapkan dana cadangan untuk bulan dengan pemasukan lebih sedikit."
};

function updateTip() {
    document.getElementById("moneyTip").textContent =
        tips[selectedProfile];
}

profileInput.addEventListener("change", updateTip);

// Memuat data saat aplikasi dibuka
profileInput.value = selectedProfile;
incomeInput.value = income;

document.getElementById("savingTarget").value = savingTarget;
document.getElementById("currentSaving").value = currentSaving;

renderAll();
updateTip();
