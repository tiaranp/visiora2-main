const tableBody = document.getElementById("userTable");
const searchInput = document.getElementById("searchInput");
let allUsers = [];

async function loadAdminData() {
    try {
        const response = await fetch("/admin-data", {
            headers: { Accept: "application/json" },
            credentials: "same-origin",
        });

        if (response.status === 401 || response.status === 403) {
            window.location.assign("login.html");
            return;
        }
        if (!response.ok) throw new Error("Gagal memuat data");

        const data = await response.json();
        document.getElementById("adminEmail").textContent = data.admin_email;
        document.getElementById("totalUsers").textContent = data.total_users;
        allUsers = data.users;
        renderUsers(allUsers);
    } catch (error) {
        tableBody.innerHTML = "";
        const row = tableBody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 5;
        cell.className = "muted";
        cell.textContent = "Terjadi kesalahan saat memuat data.";
    }
}

function renderUsers(users) {
    tableBody.innerHTML = "";

    if (users.length === 0) {
        const row = tableBody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 5;
        cell.className = "muted";
        cell.textContent = "Tidak ada pengguna.";
        return;
    }

    users.forEach((user) => {
        const row = tableBody.insertRow();
        [user.name, user.email, user.phone, user.preferred_bank, user.created_at].forEach((value) => {
            // textContent dipakai supaya input user tidak bisa menyisipkan HTML/script
            row.insertCell().textContent = value ?? "-";
        });
    });
}

searchInput.addEventListener("input", () => {
    const keyword = searchInput.value.trim().toLowerCase();
    renderUsers(
        allUsers.filter(
            (u) =>
                (u.name || "").toLowerCase().includes(keyword) ||
                (u.email || "").toLowerCase().includes(keyword)
        )
    );
});

loadAdminData();