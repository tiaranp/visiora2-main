/* =====================================================
   VISIORA - Portofolio Pilihan
   File: portofollio.js
   Data diambil dari backend (GET /portfolios).
   Akun admin dapat menambah, mengedit, dan menghapus proyek.
   Hak akses tetap diperiksa di server (middleware "admin").
   ===================================================== */

const grid = document.getElementById("portfolio-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const adminBar = document.getElementById("adminBar");
const addButton = document.getElementById("addPortfolioBtn");
const dialog = document.getElementById("portfolioDialog");
const form = document.getElementById("portfolioForm");
const dialogTitle = document.getElementById("dialogTitle");
const submitButton = document.getElementById("dialogSubmit");
const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const imageHint = document.getElementById("imageHint");
const toastEl = document.getElementById("pfToast");

const JSON_HEADERS = { Accept: "application/json" };

let projects = [];
let isAdmin = false;
let activeFilter = "all";
let editingId = null;

// ---------- Utilitas ----------
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

let toastTimer;
function showToast(message, type = "success") {
  toastEl.textContent = message;
  toastEl.className = `pf-toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastEl.className = "pf-toast"), 3200);
}

async function getCsrfToken() {
  const response = await fetch("/csrf-token", {
    credentials: "same-origin",
    headers: JSON_HEADERS,
  });

  if (!response.ok) {
    throw new Error("Sesi keamanan tidak dapat dibuat. Muat ulang halaman dan coba lagi.");
  }

  return (await response.json()).token;
}

// ---------- Data ----------
async function detectAdmin() {
  try {
    const response = await fetch("/profile-data", {
      credentials: "same-origin",
      headers: JSON_HEADERS,
    });

    if (!response.ok) {
      return false;
    }

    return (await response.json()).is_admin === true;
  } catch {
    return false;
  }
}

async function loadProjects() {
  const response = await fetch("/portfolios", { headers: JSON_HEADERS });

  if (!response.ok) {
    throw new Error("Portofolio gagal dimuat.");
  }

  projects = (await response.json()).data;
}

// ---------- Render Kartu ----------
function cardTemplate(project) {
  const image = project.image
    ? `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}" loading="lazy" onerror="this.remove()">`
    : "";

  const actions = isAdmin
    ? `<div class="admin-actions">
         <button type="button" class="admin-btn" data-action="edit" data-id="${project.id}">Edit</button>
         <button type="button" class="admin-btn danger" data-action="delete" data-id="${project.id}">Hapus</button>
       </div>`
    : "";

  return `
    <div class="card-item" data-category="${escapeHtml(project.category)}">
      <a class="card" href="${escapeHtml(project.href || "#")}">
        <div class="card-img">${image}</div>
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(project.title)}</h3>
          <p class="card-desc">${escapeHtml(project.description)}</p>
          <div class="tags">
            ${project.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
          </div>
        </div>
      </a>
      ${actions}
    </div>
  `;
}

function renderCards() {
  grid.innerHTML = projects.length
    ? projects.map(cardTemplate).join("")
    : '<p class="empty-state">Belum ada proyek portofolio.</p>';

  applyFilter();
}

// ---------- Filter Kategori ----------
function applyFilter() {
  grid.querySelectorAll(".card-item").forEach((item) => {
    const match = activeFilter === "all" || item.dataset.category === activeFilter;
    item.classList.toggle("hide", !match);
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    activeFilter = btn.dataset.filter;
    applyFilter();
  });
});

// ---------- Dialog Tambah / Edit (admin) ----------
function clearErrors() {
  form.querySelectorAll("[data-error-for]").forEach((el) => (el.textContent = ""));
}

function showPreview(src) {
  imagePreview.hidden = !src;
  imagePreview.src = src || "";
}

function openDialog(project = null) {
  editingId = project ? project.id : null;
  form.reset();
  clearErrors();

  dialogTitle.textContent = project ? "Edit Proyek" : "Tambah Proyek";
  imageHint.textContent = project
    ? "Kosongkan jika tidak ingin mengganti gambar."
    : "Gambar sampul bersifat opsional.";

  if (project) {
    form.elements.title.value = project.title;
    form.elements.description.value = project.description;
    form.elements.category.value = project.category;
    form.elements.href.value = project.href || "";
    form.elements.tags.value = project.tags.join(", ");
  }

  showPreview(project ? project.image : "");
  dialog.showModal();
  form.elements.title.focus();
}

function closeDialog() {
  dialog.close();
}

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (file) {
    showPreview(URL.createObjectURL(file));
  }
});

addButton.addEventListener("click", () => openDialog());
document.getElementById("dialogClose").addEventListener("click", closeDialog);
document.getElementById("dialogCancel").addEventListener("click", closeDialog);

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    closeDialog();
  }
});

function parseTags(value) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function showValidationErrors(errors) {
  Object.entries(errors).forEach(([field, messages]) => {
    const key = field.split(".")[0];
    const target = form.querySelector(`[data-error-for="${key}"]`);
    if (target && !target.textContent) {
      target.textContent = messages[0];
    }
  });
}

async function sendRequest(url, options) {
  const token = await getCsrfToken();
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: { ...JSON_HEADERS, "X-CSRF-TOKEN": token },
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error("Hanya akun admin yang dapat mengelola portofolio. Silakan masuk sebagai admin.");
  }

  return response;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearErrors();

  const body = new FormData();
  body.append("title", form.elements.title.value.trim());
  body.append("description", form.elements.description.value.trim());
  body.append("category", form.elements.category.value);
  body.append("href", form.elements.href.value.trim());
  parseTags(form.elements.tags.value).forEach((tag) => body.append("tags[]", tag));

  if (imageInput.files[0]) {
    body.append("image", imageInput.files[0]);
  }

  if (editingId) {
    body.append("_method", "PUT");
  }

  submitButton.disabled = true;
  submitButton.textContent = "Menyimpan...";

  try {
    const response = await sendRequest(editingId ? `/portfolios/${editingId}` : "/portfolios", {
      method: "POST",
      body,
    });

    if (response.status === 422) {
      showValidationErrors((await response.json()).errors || {});
      return;
    }

    if (!response.ok) {
      throw new Error("Gagal menyimpan proyek. Coba lagi.");
    }

    const wasEditing = editingId !== null;
    closeDialog();
    await loadProjects();
    renderCards();
    showToast(wasEditing ? "Proyek berhasil diperbarui." : "Proyek berhasil ditambahkan.");
  } catch (error) {
    showToast(error instanceof Error ? error.message : "Terjadi kesalahan.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Simpan";
  }
});

// ---------- Aksi Edit / Hapus pada Kartu ----------
grid.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || !isAdmin) {
    return;
  }

  const project = projects.find((item) => item.id === Number(button.dataset.id));
  if (!project) {
    return;
  }

  if (button.dataset.action === "edit") {
    openDialog(project);
    return;
  }

  if (!window.confirm(`Hapus proyek "${project.title}"? Tindakan ini tidak bisa dibatalkan.`)) {
    return;
  }

  try {
    const response = await sendRequest(`/portfolios/${project.id}`, { method: "DELETE" });

    if (!response.ok) {
      throw new Error("Gagal menghapus proyek. Coba lagi.");
    }

    await loadProjects();
    renderCards();
    showToast("Proyek berhasil dihapus.");
  } catch (error) {
    showToast(error instanceof Error ? error.message : "Terjadi kesalahan.", "error");
  }
});

// ---------- Inisialisasi ----------
async function init() {
  const [admin] = await Promise.all([
    detectAdmin(),
    loadProjects().catch((error) => {
      grid.innerHTML = `<p class="empty-state">${escapeHtml(error.message)}</p>`;
      throw error;
    }),
  ]);

  isAdmin = admin;
  adminBar.hidden = !isAdmin;
  renderCards();
}

init().catch(() => {});