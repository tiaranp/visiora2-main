// ================= DIREKTORI AHLI (dari database) =================
const cardsContainer = document.getElementById("cards");
const cardsStatus = document.getElementById("cardsStatus");
const filterButtons = document.querySelectorAll(".filter-btn");
const adminBar = document.getElementById("adminBar");
const addExpertBtn = document.getElementById("addExpertBtn");
const expertModal = document.getElementById("expertModal");
const expertForm = document.getElementById("expertForm");
const expertFormError = document.getElementById("expertFormError");
const expertSaveBtn = document.getElementById("expertSaveBtn");

let experts = [];
let isAdmin = false;
let editingExpertId = null;
let activeFilter = "all";

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

function revealOnScroll(el) {
  el.style.opacity = "0";
  el.style.transform = "translateY(20px)";
  el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
  revealObserver.observe(el);
}

function makeElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function safeImagePath(path) {
  return typeof path === "string" && /^images\/[A-Za-z0-9 ._\/-]+\.(?:jpg|jpeg|png|webp)$/i.test(path) && !path.includes("..");
}

function buildCard(expert) {
  const card = makeElement("article", "card");
  card.dataset.category = (expert.categories || []).join(" ");
  card.dataset.id = expert.id;

  const photo = makeElement("div", "photo");
  if (safeImagePath(expert.image)) {
    const img = document.createElement("img");
    img.src = encodeURI(expert.image);
    img.alt = expert.name;
    img.addEventListener("error", () => (img.style.display = "none"));
    photo.append(img);
  }
  const rating = makeElement("span", "rating");
  rating.append(makeElement("i", "fa-solid fa-star"), ` ${expert.rating_label}`);
  photo.append(rating);

  const body = makeElement("div", "card-body");
  body.append(makeElement("span", "role", expert.role));
  body.append(makeElement("h4", "", expert.name));
  body.append(makeElement("p", "desc", expert.description));

  const tags = makeElement("div", "tags");
  (expert.tags || []).forEach((tag) => tags.append(makeElement("span", "", tag)));
  body.append(tags);

  const meta = makeElement("div", "meta");
  const years = makeElement("span", "", "Pengalaman: ");
  years.append(makeElement("b", "", `${expert.experience_years} Tahun`));
  const projects = makeElement("span", "", "Proyek Selesai: ");
  projects.append(makeElement("b", "", `${expert.completed_projects} Elite`));
  meta.append(years, projects);
  body.append(meta);

  body.append(makeElement("blockquote", "", expert.quote));

  if (expert.room_chat && /^rc[a-z]+\.html$/.test(expert.room_chat)) {
    const link = makeElement("a", "btn btn-primary btn-block", "Pilih Ahli Ini ");
    link.href = expert.room_chat;
    link.append(makeElement("i", "fa-solid fa-arrow-right"));
    body.append(link);
  } else {
    const soon = makeElement("span", "btn btn-dark btn-block disabled", "Room chat segera hadir");
    body.append(soon);
  }

  if (isAdmin) {
    const actions = makeElement("div", "admin-actions");
    const edit = makeElement("button", "btn btn-dark", " Edit");
    edit.type = "button";
    edit.prepend(makeElement("i", "fa-solid fa-pen"));
    edit.addEventListener("click", () => openExpertModal(expert));
    const del = makeElement("button", "btn btn-danger", " Hapus");
    del.type = "button";
    del.prepend(makeElement("i", "fa-solid fa-trash"));
    del.addEventListener("click", () => deleteExpert(expert));
    actions.append(edit, del);
    body.append(actions);
  }

  card.append(photo, body);
  return card;
}

function applyFilter() {
  cardsContainer.querySelectorAll(".card").forEach((card) => {
    const categories = card.dataset.category.split(" ");
    card.classList.toggle("hide", !(activeFilter === "all" || categories.includes(activeFilter)));
  });
}

function renderExperts() {
  cardsContainer.replaceChildren();
  if (experts.length === 0) {
    cardsContainer.append(makeElement("p", "cards-status", "Belum ada ahli terdaftar."));
    return;
  }
  experts.forEach((expert) => {
    const card = buildCard(expert);
    cardsContainer.append(card);
    revealOnScroll(card);
  });
  applyFilter();
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    applyFilter();
  });
});

async function loadExperts() {
  try {
    const response = await fetch("/experts", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Gagal memuat");
    experts = (await response.json()).data;
    renderExperts();
  } catch (error) {
    console.error(error);
    cardsContainer.replaceChildren(makeElement("p", "cards-status", "Tim ahli tidak dapat dimuat. Muat ulang halaman."));
  }
}

async function detectAdmin() {
  try {
    const response = await fetch("/profile-data", {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return;
    isAdmin = (await response.json()).is_admin === true;
  } catch (error) {
    isAdmin = false;
  }
  adminBar.hidden = !isAdmin;
}

// ================= ADMIN: TAMBAH / EDIT / HAPUS =================
async function getCsrfToken() {
  const response = await fetch("/csrf-token", {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Sesi keamanan tidak dapat dibuat. Muat ulang halaman.");
  return (await response.json()).token;
}

function showFormError(message) {
  expertFormError.textContent = message;
  expertFormError.hidden = !message;
}

function openExpertModal(expert = null) {
  editingExpertId = expert ? expert.id : null;
  document.getElementById("expertModalTitle").textContent = expert ? "Edit Ahli" : "Tambah Ahli";
  expertForm.reset();
  showFormError("");

  if (expert) {
    expertForm.elements.name.value = expert.name;
    expertForm.elements.role.value = expert.role;
    expertForm.elements.description.value = expert.description;
    expertForm.elements.tags.value = (expert.tags || []).join(", ");
    expertForm.elements.experience_years.value = expert.experience_years;
    expertForm.elements.completed_projects.value = expert.completed_projects;
    expertForm.elements.quote.value = expert.quote;
    expertForm.elements.rating_label.value = expert.rating_label || "";
    expertForm.elements.sort_order.value = expert.sort_order;
    expertForm.elements.room_chat.value = expert.room_chat || "";
    expertForm.querySelectorAll('input[name="categories"]').forEach((box) => {
      box.checked = (expert.categories || []).includes(box.value);
    });
  }
  expertModal.hidden = false;
  expertForm.elements.name.focus();
}

function closeExpertModal() {
  expertModal.hidden = true;
}

expertModal.addEventListener("click", (event) => {
  if (event.target.closest("[data-close]")) closeExpertModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !expertModal.hidden) closeExpertModal();
});
addExpertBtn.addEventListener("click", () => openExpertModal());

expertForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showFormError("");

  const form = new FormData();
  const fields = expertForm.elements;
  ["name", "role", "description", "experience_years", "completed_projects", "quote", "rating_label", "sort_order", "room_chat"].forEach((key) => {
    const value = fields[key].value.trim();
    if (value !== "") form.append(key, value);
  });
  fields.tags.value.split(",").map((t) => t.trim()).filter(Boolean).forEach((t) => form.append("tags[]", t));
  expertForm.querySelectorAll('input[name="categories"]:checked').forEach((box) => form.append("categories[]", box.value));
  if (fields.image.files[0]) form.append("image", fields.image.files[0]);

  expertSaveBtn.disabled = true;
  try {
    const token = await getCsrfToken();
    const url = editingExpertId ? `/admin/experts/${editingExpertId}` : "/admin/experts";
    const response = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { Accept: "application/json", "X-CSRF-TOKEN": token },
      body: form,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const firstError = data.errors ? Object.values(data.errors)[0][0] : data.message;
      throw new Error(firstError || "Gagal menyimpan ahli.");
    }
    closeExpertModal();
    await loadExperts();
  } catch (error) {
    showFormError(error.message);
  } finally {
    expertSaveBtn.disabled = false;
  }
});

async function deleteExpert(expert) {
  if (!window.confirm(`Hapus ${expert.name} dari Tim Ahli?`)) return;
  try {
    const token = await getCsrfToken();
    const response = await fetch(`/admin/experts/${expert.id}`, {
      method: "DELETE",
      credentials: "same-origin",
      headers: { Accept: "application/json", "X-CSRF-TOKEN": token },
    });
    if (!response.ok) throw new Error("Gagal menghapus ahli.");
    await loadExperts();
  } catch (error) {
    window.alert(error.message);
  }
}

// Admin dideteksi dulu supaya tombol edit langsung tampil pada render pertama.
detectAdmin().then(loadExperts);

// ================= NEWSLETTER =================
const newsletterForm = document.getElementById("newsletterForm");

newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = newsletterForm.querySelector("input");
  alert("Terima kasih! " + input.value + " berhasil didaftarkan.");
  newsletterForm.reset();
});

// ================= EFEK MUNCUL SAAT SCROLL =================
document.querySelectorAll(".step, .stat-card, .cta-box").forEach(revealOnScroll);
