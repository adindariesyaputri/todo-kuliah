# Day 4 — Template Project To-Do List Tugas Kuliah (Pure `localStorage`)

Panduan lengkap membangun aplikasi **To-Do List Tugas Kuliah** menggunakan HTML5, CSS3, dan JavaScript murni dengan penyimpanan **`localStorage`** — langsung jalan, bebas ribet setup server, dan datanya tetap tersimpan di browser meski halaman di-*refresh* atau ditutup.

---

## Struktur Folder Project

Buat satu folder utama bernama `ToDoList` (atau `todo-kuliah`) di laptopmu (folder inilah yang akan di-*push* ke GitHub dan di-*deploy* ke Vercel di Day 5):

```text
ToDoList/
├── index.html
├── css/
│   └── style.css
└── js/
    └── script.js
```

---

## Kode Lengkap Project (Siap Jalan)

### 1. File `index.html`

```html
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>To-Do List Tugas Kuliah</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <main class="todo-app">
    <header class="app-header">
      <div>
        <h1>To-Do List Tugas Kuliah</h1>
        <p>Catat tugas, atur prioritas &amp; deadline, dan tandai yang sudah selesai.</p>
      </div>
      <span class="counter-pill" id="sisa-tugas">0 tersisa</span>
    </header>

    <form id="todo-form" class="todo-form" novalidate>
      <div class="input-row">
        <input type="text" id="todo-input" placeholder="Tulis nama tugas kuliah...">
        <button type="submit" class="btn-tambah">Tambah</button>
      </div>

      <div class="form-meta-row">
        <div class="priority-row">
          <span class="meta-title">Prioritas:</span>
          <label class="radio-option">
            <input type="radio" name="prioritas" value="Tinggi"> Tinggi
          </label>
          <label class="radio-option">
            <input type="radio" name="prioritas" value="Sedang" checked> Sedang
          </label>
          <label class="radio-option">
            <input type="radio" name="prioritas" value="Rendah"> Rendah
          </label>
        </div>

        <div class="deadline-wrap">
          <label for="todo-deadline">Deadline:</label>
          <input type="date" id="todo-deadline">
        </div>
      </div>

      <p id="form-error" class="form-error" aria-live="polite"></p>
    </form>

    <div class="toolbar">
      <div class="filter-group" id="filter-group">
        <button type="button" class="filter-btn active" data-filter="semua">Semua</button>
        <button type="button" class="filter-btn" data-filter="aktif">Aktif</button>
        <button type="button" class="filter-btn" data-filter="selesai">Selesai</button>
      </div>
      <button type="button" class="btn-clear" id="btn-clear-done">Hapus yang selesai</button>
    </div>

    <ul id="todo-list" class="todo-list"></ul>
  </main>

  <script src="js/script.js"></script>
</body>
</html>
```

### 2. File `css/style.css`

```css
:root {
  --bg-grad: linear-gradient(135deg, #d1fae5 0%, #ecfdf5 45%, #ffffff 100%);
  --surface: #ffffff;
  --surface-soft: #f3f9f5;
  --border: #d7e7dd;
  --border-strong: #b4d4c0;
  --text: #0f2419;
  --muted: #4b6357;
  --accent: #15803d;
  --accent-grad: linear-gradient(135deg, #15803d 0%, #0d9488 100%);
  --accent-soft: #e6f7ee;
  --danger: #b91c1c;
  --danger-soft: #fef2f2;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: 'Segoe UI', Arial, sans-serif;
  background: var(--bg-grad);
  color: var(--text);
  padding: 28px 16px 48px;
}

.todo-app {
  background: var(--surface);
  max-width: 580px;
  width: 100%;
  margin: 0 auto;
  padding: 26px;
  border-radius: 18px;
  border: 1px solid var(--border);
  border-top: 5px solid var(--accent);
  box-shadow: 0 12px 32px rgba(15, 36, 25, 0.08);
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
}

.app-header h1 {
  margin: 0 0 4px;
  font-size: 23px;
}

.app-header p {
  margin: 0;
  font-size: 13.5px;
  color: var(--muted);
}

.counter-pill {
  font-size: 12px;
  font-weight: 700;
  padding: 6px 11px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  white-space: nowrap;
}

.todo-form {
  background: var(--surface-soft);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 18px;
}

.input-row {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

#todo-input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 14px;
}

#todo-input:focus,
#todo-deadline:focus {
  outline: 2px solid var(--accent);
  outline-offset: -1px;
}

.btn-tambah {
  padding: 10px 16px;
  border: none;
  border-radius: 10px;
  background: var(--accent-grad);
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.btn-tambah:hover {
  transform: translateY(-1px);
  opacity: 0.94;
}

.form-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
}

.priority-row,
.deadline-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.meta-title,
.deadline-wrap label {
  font-weight: 600;
  color: var(--muted);
}

.radio-option {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  cursor: pointer;
}

.radio-option input {
  accent-color: var(--accent);
}

#todo-deadline {
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  cursor: pointer;
}

.form-error {
  margin: 8px 0 0;
  font-size: 12.5px;
  color: var(--danger);
  min-height: 18px;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.filter-group {
  display: flex;
  gap: 6px;
}

.filter-btn {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.filter-btn.active {
  background: var(--accent-grad);
  color: #ffffff;
  border-color: transparent;
}

.btn-clear {
  background: none;
  border: none;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.btn-clear:hover {
  color: var(--danger);
}

.todo-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-left: 4px solid var(--accent);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.todo-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(15, 36, 25, 0.06);
}

.todo-item.prio-tinggi { border-left-color: #b91c1c; }
.todo-item.prio-sedang { border-left-color: #b45309; }
.todo-item.prio-rendah { border-left-color: #15803d; }

.btn-selesai {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid var(--border-strong);
  background: var(--surface);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  flex-shrink: 0;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease, transform 0.15s ease;
}

.btn-selesai:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
  transform: scale(1.06);
}

.btn-selesai svg {
  width: 14px;
  height: 14px;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.todo-item.selesai .btn-selesai {
  background: var(--accent-grad);
  border-color: transparent;
}

.todo-item.selesai .btn-selesai svg {
  opacity: 1;
}

.todo-left {
  flex: 1;
  cursor: pointer;
}

.todo-title {
  display: block;
  font-weight: 600;
  font-size: 14.5px;
}

.todo-item.selesai .todo-title {
  text-decoration: line-through;
  color: var(--muted);
}

.meta-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 5px;
  font-size: 11.5px;
}

.prio-badge,
.deadline-badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-weight: 600;
}

.badge-tinggi { background: #fef2f2; color: #b91c1c; }
.badge-sedang { background: #fffbeb; color: #b45309; }
.badge-rendah { background: #ecfdf5; color: #15803d; }

.deadline-badge {
  background: var(--surface-soft);
  color: var(--muted);
  border: 1px solid var(--border);
}

.deadline-badge.overdue {
  background: #fef2f2;
  color: #b91c1c;
  border-color: #fecaca;
}

.btn-hapus {
  background: var(--danger-soft);
  color: var(--danger);
  border: none;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.btn-hapus:hover {
  background: #fee2e2;
}

.empty-state {
  text-align: center;
  padding: 24px;
  border: 1px dashed var(--border-strong);
  border-radius: 12px;
  color: var(--muted);
  font-size: 13.5px;
}

@media (max-width: 520px) {
  .input-row {
    flex-direction: column;
  }
}
```

### 3. File `js/script.js`

```javascript
const STORAGE_KEY = "todo_kuliah_v1";

// Contoh data awal jika browser masih kosong
const DEFAULT_TASKS = [
  { id: 1, judul: "Menyelesaikan laporan praktikum Basis Data", prioritas: "Tinggi", deadline: "2026-12-10", selesai: false },
  { id: 2, judul: "Membuat slide presentasi kelompok PBO", prioritas: "Sedang", deadline: "2026-12-12", selesai: false },
  { id: 3, judul: "Push project To-Do List ke GitHub & Vercel", prioritas: "Rendah", deadline: "2026-12-14", selesai: true }
];

function muatData() {
  const tersimpan = localStorage.getItem(STORAGE_KEY);
  return tersimpan ? JSON.parse(tersimpan) : DEFAULT_TASKS;
}

function simpanData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarTugas));
}

function formatDeadline(isoDate) {
  if (!isoDate) return "";
  const [tahun, bulanAngka, tanggal] = isoDate.split("-");
  const namaBulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return tanggal + " " + (namaBulan[parseInt(bulanAngka, 10) - 1] || bulanAngka) + " " + tahun;
}

function isOverdue(isoDate, selesai) {
  if (!isoDate || selesai) return false;
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);
  return new Date(isoDate + "T00:00:00") < hariIni;
}

let daftarTugas = muatData();
let filterAktif = "semua";

const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoDeadline = document.querySelector("#todo-deadline");
const todoList = document.querySelector("#todo-list");
const formError = document.querySelector("#form-error");
const sisaTugasEl = document.querySelector("#sisa-tugas");
const filterGroup = document.querySelector("#filter-group");
const btnClearDone = document.querySelector("#btn-clear-done");

function renderTugas() {
  const jumlahAktif = daftarTugas.filter(function (t) { return !t.selesai; }).length;
  sisaTugasEl.textContent = jumlahAktif + " tersisa";

  const tampil = daftarTugas.filter(function (t) {
    if (filterAktif === "aktif") return !t.selesai;
    if (filterAktif === "selesai") return t.selesai;
    return true;
  });

  todoList.innerHTML = "";
  if (tampil.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Belum ada tugas pada kategori ini.";
    todoList.appendChild(empty);
    return;
  }

  tampil.forEach(function (tugas) {
    const prioKey = tugas.prioritas.toLowerCase();
    const li = document.createElement("li");
    li.className = "todo-item prio-" + prioKey + (tugas.selesai ? " selesai" : "");

    function toggleSelesai() {
      tugas.selesai = !tugas.selesai;
      simpanData();
      renderTugas();
    }

    const btnSelesai = document.createElement("button");
    btnSelesai.type = "button";
    btnSelesai.className = "btn-selesai";
    btnSelesai.setAttribute("aria-pressed", String(tugas.selesai));
    btnSelesai.setAttribute("aria-label", (tugas.selesai ? "Batalkan selesai: " : "Tandai selesai: ") + tugas.judul);
    btnSelesai.title = tugas.selesai ? "Batalkan selesai" : "Tandai selesai";
    btnSelesai.innerHTML = '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>';
    btnSelesai.addEventListener("click", toggleSelesai);

    const left = document.createElement("div");
    left.className = "todo-left";
    left.addEventListener("click", toggleSelesai);

    const title = document.createElement("span");
    title.className = "todo-title";
    title.textContent = tugas.judul;

    const meta = document.createElement("div");
    meta.className = "meta-badges";

    const prio = document.createElement("span");
    prio.className = "prio-badge badge-" + prioKey;
    prio.textContent = "Prioritas: " + tugas.prioritas;
    meta.appendChild(prio);

    if (tugas.deadline) {
      const lewat = isOverdue(tugas.deadline, tugas.selesai);
      const dl = document.createElement("span");
      dl.className = "deadline-badge" + (lewat ? " overdue" : "");
      dl.textContent = "Deadline: " + formatDeadline(tugas.deadline) + (lewat ? " (Lewat)" : "");
      meta.appendChild(dl);
    }

    left.appendChild(title);
    left.appendChild(meta);

    const btnHapus = document.createElement("button");
    btnHapus.type = "button";
    btnHapus.className = "btn-hapus";
    btnHapus.textContent = "Hapus";
    btnHapus.addEventListener("click", function () {
      daftarTugas = daftarTugas.filter(function (item) { return item.id !== tugas.id; });
      simpanData();
      renderTugas();
    });

    li.appendChild(btnSelesai);
    li.appendChild(left);
    li.appendChild(btnHapus);
    todoList.appendChild(li);
  });
}

todoForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const judul = todoInput.value.trim();
  const radioTerpilih = document.querySelector('input[name="prioritas"]:checked');

  if (judul === "") {
    formError.textContent = "Nama tugas tidak boleh kosong.";
    return;
  }

  formError.textContent = "";
  daftarTugas.unshift({
    id: Date.now(),
    judul: judul,
    prioritas: radioTerpilih ? radioTerpilih.value : "Sedang",
    deadline: todoDeadline.value || "",
    selesai: false
  });

  simpanData();
  todoInput.value = "";
  todoDeadline.value = "";
  renderTugas();
});

todoInput.addEventListener("input", function () {
  if (formError.textContent !== "") formError.textContent = "";
});

filterGroup.addEventListener("click", function (event) {
  const btn = event.target.closest(".filter-btn");
  if (!btn) return;
  filterAktif = btn.getAttribute("data-filter");
  filterGroup.querySelectorAll(".filter-btn").forEach(function (b) {
    b.classList.toggle("active", b === btn);
  });
  renderTugas();
});

btnClearDone.addEventListener("click", function () {
  daftarTugas = daftarTugas.filter(function (t) { return !t.selesai; });
  simpanData();
  renderTugas();
});

renderTugas();
```

---

## 3 Misi Kustomisasi Wajib (Day 4)

Setelah menjalankan template di atas di browser dan memastikan data tetap ada saat halaman di-*refresh*, kerjakan **3 misi pengembangan** ini:

1. **Ubah Tema Warna & Tipografi:** Ubah warna gradien `--bg-grad`, warna tombol `--accent-grad`, dan gaya font sesuai seleramu.
2. **Modifikasi Bentuk Kartu / Tombol:** Ubah sudut kartu, gaya tombol (misal tombol *pill* `border-radius: 999px`), atau tambahkan tombol **Mode Gelap**.
3. **Tambah Informasi Mata Kuliah:** Tambahkan 1 input singkat `Mata Kuliah` (atau pilihan `<select>`) di dalam form, simpan di `localStorage`, lalu tampilkan di setiap kartu tugas di samping badge prioritas dan deadline.

### Tips Pakai Sehari-hari Setelah Deploy (Day 5)
Setelah link `.vercel.app`-mu aktif di Day 5, buka link tersebut di **Chrome/Safari HP** lalu pilih **Add to Home Screen** (*Tambahkan ke Layar Utama*). Aplikasi To-Do List buatanmu akan langsung punya ikon sendiri di layar HP dan semua tugas tetap tersimpan otomatis di `localStorage`.

---

## Format Pengumpulan Malam (Review Mentor)

```text
Nama: [Nama Kamu]
Kustomisasi yang dibuat: [1–2 kalimat singkat]
Kendala / Error (jika ada): [lampirkan screenshot halaman + tab Console]
```
