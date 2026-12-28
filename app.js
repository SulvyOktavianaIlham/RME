const icons = {
  logo: '<path d="M12 21s-7-4.4-7-10.2A4.2 4.2 0 0 1 12 8.2a4.2 4.2 0 0 1 7 2.6C19 16.6 12 21 12 21Z"/><path d="M12 6V2m-2 2h4M8 13h8m-4-4v8"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/>',
  plus: '<path d="M12 5v14m-7-7h14"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  patients: '<path d="M12 8v8m-4-4h8"/><circle cx="12" cy="12" r="9"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6"/>',
  close: '<path d="m18 6-12 12M6 6l12 12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3"/>',
  activity: '<path d="M3 12h4l3-9 4 18 3-9h4"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1Z"/>',
};

const icon = (name, extra = "") => `<svg ${extra} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const storageKey = "ruang-sehat-patients-v1";
const demoPatients = [
  { id: "p-2028", name: "Nadia Putri", initials: "NP", code: "PS-0028", age: 24, gender: "Perempuan", phone: "0812 •••• 2481", complaint: "Pemeriksaan rutin", status: "Selesai", date: "Hari ini, 09.30" },
  { id: "p-2027", name: "Rizky Pratama", initials: "RP", code: "PS-0027", age: 32, gender: "Laki-laki", phone: "0857 •••• 9172", complaint: "Sakit kepala", status: "Menunggu", date: "Hari ini, 09.15" },
  { id: "p-2026", name: "Alya Safitri", initials: "AS", code: "PS-0026", age: 19, gender: "Perempuan", phone: "0813 •••• 4025", complaint: "Konsultasi umum", status: "Selesai", date: "Hari ini, 08.50" },
  { id: "p-2025", name: "Dimas Saputra", initials: "DS", code: "PS-0025", age: 41, gender: "Laki-laki", phone: "0821 •••• 6834", complaint: "Kontrol kesehatan", status: "Selesai", date: "Kemarin, 14.20" },
  { id: "p-2024", name: "Siti Rahmawati", initials: "SR", code: "PS-0024", age: 28, gender: "Perempuan", phone: "0878 •••• 1930", complaint: "Pemeriksaan rutin", status: "Selesai", date: "Kemarin, 10.05" },
];

let patients = loadPatients();
let activeView = "dashboard";
let query = "";
let toastTimer;

function loadPatients() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : demoPatients;
  } catch (error) {
    console.error("Data demo pasien tidak dapat dibaca dari penyimpanan lokal.", error);
    return demoPatients;
  }
}

function persistPatients() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(patients));
    return true;
  } catch (error) {
    console.error("Data demo pasien tidak dapat disimpan di penyimpanan lokal.", error);
    showToast("Penyimpanan browser penuh atau tidak tersedia.");
    return false;
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function todayLabel() {
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

function render() {
  const isPatients = activeView === "patients";
  document.querySelector("#app").innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">${icon("logo")}</div>
          <div class="brand-copy"><div class="brand-name">Ruang Sehat</div><div class="brand-caption">Catatan yang penuh perhatian</div></div>
        </div>
        <div class="nav-label">Menu utama</div>
        <nav class="nav" aria-label="Navigasi utama">
          ${navButton("dashboard", "grid", "Dashboard", !isPatients)}
          ${navButton("patients", "users", "Data Pasien", isPatients)}
          ${navButton("calendar", "calendar", "Kunjungan", false)}
          ${navButton("reports", "chart", "Laporan", false)}
        </nav>
        <div class="sidebar-spacer"></div>
        <div class="side-note"><div class="side-note-title">${icon("activity")}Ruang yang aman</div><p>Data pada halaman demo ini tersimpan hanya di browser perangkat Anda.</p></div>
        <div class="profile"><div class="avatar">SOI</div><div class="profile-copy"><div class="profile-name">Sulvy Oktaviana Ilham</div><div class="profile-role">Administrator</div></div></div>
      </aside>
      <main class="main">
        <header class="topbar">
          <div class="breadcrumb">Ruang Sehat <span> / </span> <strong>${isPatients ? "Data Pasien" : "Dashboard"}</strong></div>
          <div class="topbar-right"><span class="today">${todayLabel()}</span><button class="icon-button" type="button" aria-label="Notifikasi">${icon("bell")}</button></div>
        </header>
        <div class="content">
          <section class="welcome">
            <div><div class="eyebrow">${isPatients ? "Pengelolaan pasien" : "Ringkasan klinik"}</div><h1>${isPatients ? "Data Pasien" : "Selamat datang, Sulvy"} <span aria-hidden="true">${isPatients ? "" : "✦"}</span></h1><p>${isPatients ? "Kelola informasi dan kunjungan pasien dengan praktis." : "Semoga harimu menyenangkan. Ini ringkasan aktivitas klinikmu."}</p></div>
            <button class="primary-button" type="button" data-action="add">${icon("plus")}Tambah pasien</button>
          </section>
          <section class="stats" aria-label="Statistik pasien">
            ${statCard("Total pasien", patients.length, "Terdaftar di browser ini", "users")}
            ${statCard("Kunjungan hari ini", patients.filter((item) => item.date.startsWith("Hari ini")).length, "Pasien tercatat hari ini", "calendar", "green")}
            ${statCard("Menunggu", patients.filter((item) => item.status === "Menunggu").length, "Perlu ditindaklanjuti", "clock", "orange")}
            ${statCard("Selesai", patients.filter((item) => item.status === "Selesai").length, "Status kunjungan selesai", "check", "green")}
          </section>
          ${isPatients ? "" : dashboardPanels()}
          ${patientTable()}
          <footer class="footer">Dirancang dengan perhatian oleh <strong>Sulvy Oktaviana Ilham</strong> · Data hanya untuk demo lokal</footer>
        </div>
      </main>
      ${mobileNav()}
    </div>
    <div id="modal-root"></div>
    <div id="toast-root" aria-live="polite"></div>`;
  bindEvents();
}

function navButton(view, glyph, label, active) {
  return `<button type="button" class="nav-item ${active ? "active" : ""}" data-view="${view}">${icon(glyph)}<span>${label}</span></button>`;
}

function mobileNav() {
  return `<nav class="mobile-nav" aria-label="Navigasi bawah">
    <button class="${activeView === "dashboard" ? "active" : ""}" type="button" data-view="dashboard">${icon("home")}Beranda</button>
    <button class="${activeView === "patients" ? "active" : ""}" type="button" data-view="patients">${icon("users")}Pasien</button>
    <button type="button" data-action="add">${icon("plus")}Tambah</button>
    <button type="button" data-view="calendar">${icon("calendar")}Kunjungan</button>
  </nav>`;
}

function statCard(label, value, caption, glyph, color = "") {
  return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon ${color}">${icon(glyph)}</span></div><div class="stat-number">${value}</div><div class="stat-foot">${caption}</div></article>`;
}

function dashboardPanels() {
  const week = [3, 5, 4, 8, 6, 9, 7];
  const points = week.map((value, index) => `${25 + index * 52},${119 - value * 10}`).join(" ");
  return `<section class="dashboard-grid">
    <article class="panel">
      <div class="panel-heading"><div><h2>Aktivitas kunjungan</h2><p>Ringkasan kunjungan selama sepekan</p></div><select class="select-small" aria-label="Periode grafik"><option>7 hari terakhir</option></select></div>
      <div class="chart-area"><svg viewBox="0 0 360 140" role="img" aria-label="Grafik kunjungan pasien selama tujuh hari">
        <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b39bd9" stop-opacity=".3"/><stop offset="1" stop-color="#b39bd9" stop-opacity="0"/></linearGradient></defs>
        <path class="chart-grid" d="M15 25H350M15 58H350M15 91H350M15 124H350"/>
        <polygon class="chart-fill" points="25,119 ${points} 337,124 25,124"/>
        <polyline class="chart-line" points="${points}"/>
        ${week.map((value, index) => `<circle class="chart-dot" cx="${25 + index * 52}" cy="${119 - value * 10}" r="3.5"/>`).join("")}
      </svg></div>
      <div class="chart-labels"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span></div>
    </article>
    <article class="panel">
      <div class="panel-heading"><div><h2>Aktivitas terbaru</h2><p>Catatan pasien terkini</p></div></div>
      <div class="activity-list">${patients.slice(0, 3).map((patient, index) => `
        <div class="activity"><div class="activity-icon ${index === 1 ? "green" : index === 2 ? "orange" : ""}">${icon(index === 1 ? "check" : index === 2 ? "clock" : "users")}</div>
          <div class="activity-copy"><strong>${escapeHTML(patient.name)}</strong><span>${escapeHTML(patient.complaint || "Kunjungan pasien")}</span></div><span class="activity-time">${escapeHTML(patient.date.split(",").slice(-1)[0].trim())}</span>
        </div>`).join("") || '<div class="empty-state">Belum ada aktivitas.</div>'}</div>
    </article>
  </section>`;
}

function patientTable() {
  const filtered = patients.filter((patient) => `${patient.name} ${patient.code} ${patient.phone} ${patient.complaint}`.toLowerCase().includes(query.toLowerCase()));
  return `<section class="panel table-panel">
    <div class="panel-heading"><div><h2>Pasien terbaru</h2><p>${activeView === "patients" ? "Daftar pasien dan status kunjungan" : "Pantau data pasien yang baru ditambahkan"}</p></div>
      <div class="table-tools"><label class="search-wrap">${icon("search")}<input class="search-input" type="search" placeholder="Cari nama atau ID..." aria-label="Cari pasien" value="${escapeHTML(query)}"></label><button class="secondary-button" type="button" data-action="export">${icon("download")}Ekspor</button></div>
    </div>
    ${filtered.length ? `<div class="table-wrap"><table><thead><tr><th>Nama pasien</th><th>Usia / gender</th><th>Kontak</th><th>Keluhan</th><th>Kunjungan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
      ${filtered.map((patient) => `<tr>
        <td><div class="patient-cell"><div class="avatar">${escapeHTML(patient.initials)}</div><div><strong>${escapeHTML(patient.name)}</strong><small>${escapeHTML(patient.code)}</small></div></div></td>
        <td>${escapeHTML(patient.age)} th · ${escapeHTML(patient.gender)}</td><td>${escapeHTML(patient.phone)}</td><td>${escapeHTML(patient.complaint)}</td><td>${escapeHTML(patient.date)}</td>
        <td><span class="status ${patient.status === "Menunggu" ? "waiting" : ""}">${escapeHTML(patient.status)}</span></td>
        <td><div class="row-actions"><button class="row-action" type="button" data-action="edit" data-id="${escapeHTML(patient.id)}" aria-label="Edit ${escapeHTML(patient.name)}">${icon("edit")}</button><button class="row-action" type="button" data-action="delete" data-id="${escapeHTML(patient.id)}" aria-label="Hapus ${escapeHTML(patient.name)}">${icon("trash")}</button></div></td>
      </tr>`).join("")}
    </tbody></table></div>` : `<div class="empty-state">${query ? "Tidak ada pasien yang cocok dengan pencarian." : "Belum ada data pasien. Tambahkan pasien pertama Anda."}</div>`}
    <div class="table-footer"><span>Menampilkan ${filtered.length} dari ${patients.length} pasien</span><span>Data tersimpan di perangkat ini</span></div>
  </section>`;
}

function bindEvents() {
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
    const view = button.dataset.view;
    if (view === "dashboard" || view === "patients") {
      activeView = view;
      render();
    } else {
      showToast("Menu ini belum tersedia pada versi demo.");
    }
  }));
  document.querySelectorAll('[data-action="add"]').forEach((button) => button.addEventListener("click", () => openForm()));
  document.querySelectorAll('[data-action="edit"]').forEach((button) => button.addEventListener("click", () => openForm(button.dataset.id)));
  document.querySelectorAll('[data-action="delete"]').forEach((button) => button.addEventListener("click", () => deletePatient(button.dataset.id)));
  document.querySelectorAll('[data-action="export"]').forEach((button) => button.addEventListener("click", exportPatients));
  document.querySelector(".search-input")?.addEventListener("input", (event) => {
    query = event.target.value;
    const selection = query.length;
    render();
    const input = document.querySelector(".search-input");
    input.focus();
    input.setSelectionRange(selection, selection);
  });
}

function openForm(id = "") {
  const patient = patients.find((item) => item.id === id);
  const modalRoot = document.querySelector("#modal-root");
  modalRoot.innerHTML = `<div class="overlay" data-action="overlay">
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
      <header class="modal-head"><div><h2 id="form-title">${patient ? "Edit data pasien" : "Tambah pasien baru"}</h2><p>Lengkapi informasi dasar kunjungan pasien.</p></div><button class="close-button" type="button" data-action="close" aria-label="Tutup">${icon("close")}</button></header>
      <form class="patient-form" id="patient-form">
        <div class="form-grid">
          <div class="field full"><label for="patient-name">Nama lengkap *</label><input id="patient-name" name="name" required maxlength="80" placeholder="Contoh: Nadia Putri" value="${escapeHTML(patient?.name || "")}"></div>
          <div class="field"><label for="patient-age">Usia *</label><input id="patient-age" name="age" type="number" min="0" max="120" required placeholder="Contoh: 24" value="${escapeHTML(patient?.age ?? "")}"></div>
          <div class="field"><label for="patient-gender">Jenis kelamin *</label><select id="patient-gender" name="gender" required><option value="">Pilih jenis kelamin</option><option ${patient?.gender === "Perempuan" ? "selected" : ""}>Perempuan</option><option ${patient?.gender === "Laki-laki" ? "selected" : ""}>Laki-laki</option></select></div>
          <div class="field"><label for="patient-phone">Nomor telepon</label><input id="patient-phone" name="phone" type="tel" maxlength="24" placeholder="08xx xxxx xxxx" value="${escapeHTML(patient?.phone || "")}"></div>
          <div class="field"><label for="patient-status">Status kunjungan</label><select id="patient-status" name="status"><option ${patient?.status === "Menunggu" ? "selected" : ""}>Menunggu</option><option ${!patient || patient.status === "Selesai" ? "selected" : ""}>Selesai</option></select></div>
          <div class="field full"><label for="patient-complaint">Keluhan / tujuan kunjungan</label><textarea id="patient-complaint" name="complaint" maxlength="180" placeholder="Tuliskan secara singkat...">${escapeHTML(patient?.complaint || "")}</textarea></div>
        </div>
        <p class="form-note">Demo lokal: hindari memasukkan informasi pasien yang sensitif. Data disimpan di browser perangkat ini dan tidak dikirim ke server.</p>
        <div class="form-actions"><button class="secondary-button" type="button" data-action="close">Batal</button><button class="primary-button" type="submit">${icon("check")}Simpan data</button></div>
      </form>
    </section>
  </div>`;
  modalRoot.querySelector("#patient-name").focus();
  modalRoot.querySelectorAll('[data-action="close"]').forEach((button) => button.addEventListener("click", closeForm));
  modalRoot.querySelector(".overlay").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeForm();
  });
  modalRoot.querySelector("#patient-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name")).trim();
    if (!name) return;
    if (patient) {
      Object.assign(patient, {
        name, initials: initials(name), age: Number(formData.get("age")), gender: formData.get("gender"),
        phone: String(formData.get("phone")).trim() || "—", complaint: String(formData.get("complaint")).trim() || "Kunjungan umum",
        status: formData.get("status"),
      });
    } else {
      const newPatient = {
        id: `p-${Date.now()}`, name, initials: initials(name), code: `PS-${String(patients.length + 1).padStart(4, "0")}`,
        age: Number(formData.get("age")), gender: formData.get("gender"),
        phone: String(formData.get("phone")).trim() || "—", complaint: String(formData.get("complaint")).trim() || "Kunjungan umum",
        status: formData.get("status"), date: `Hari ini, ${new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date())}`,
      };
      patients.unshift(newPatient);
    }
    if (persistPatients()) {
      closeForm();
      render();
      showToast(patient ? "Data pasien berhasil diperbarui." : "Pasien baru berhasil ditambahkan.");
    }
  });
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("");
}

function closeForm() {
  document.querySelector("#modal-root").innerHTML = "";
}

function deletePatient(id) {
  const patient = patients.find((item) => item.id === id);
  if (!patient || !window.confirm(`Hapus data demo ${patient.name}?`)) return;
  patients = patients.filter((item) => item.id !== id);
  if (persistPatients()) {
    render();
    showToast("Data pasien telah dihapus.");
  }
}

function exportPatients() {
  const headers = ["ID", "Nama", "Usia", "Jenis kelamin", "Telepon", "Keluhan", "Status", "Kunjungan"];
  const rows = patients.map((item) => [item.code, item.name, item.age, item.gender, item.phone, item.complaint, item.status, item.date]);
  const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  link.download = "data-pasien-demo.csv";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Ekspor CSV berhasil diunduh.");
}

function showToast(message) {
  const root = document.querySelector("#toast-root");
  if (!root) return;
  clearTimeout(toastTimer);
  root.innerHTML = `<div class="toast">${icon("check")}<span>${escapeHTML(message)}</span></div>`;
  toastTimer = setTimeout(() => { root.innerHTML = ""; }, 3000);
}

render();
