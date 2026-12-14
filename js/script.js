
const STORAGE_KEY = "todo_kuliah_v1";
const TOPIC_STORAGE_KEY = "todo_topics_v1";

// Contoh data awal jika browser masih kosong
const DEFAULT_TASKS = [
  {
    id: 1,
    judul: "Menyelesaikan laporan praktikum Basis Data",
    mataKuliah: "",
    prioritas: "Tinggi",
    deadline: "2026-12-10",
    selesai: false
  },
  {
    id: 2,
    judul: "Membuat slide presentasi kelompok PBO",
    mataKuliah: "",
    prioritas: "Sedang",
    deadline: "2026-12-12",
    selesai: false
  },
  {
    id: 3,
    judul: "Push project To-Do List ke GitHub & Vercel",
    mataKuliah: "",
    prioritas: "Rendah",
    deadline: "2026-12-14",
    selesai: true
  }
];

// ==============================
// 1. MENGELOLA LOCAL STORAGE
// ==============================

function muatData() {
  const tersimpan = localStorage.getItem(STORAGE_KEY);

  if (!tersimpan) return DEFAULT_TASKS;

  try {
    const data = JSON.parse(tersimpan);
    return Array.isArray(data) ? data : DEFAULT_TASKS;
  } catch (error) {
    return DEFAULT_TASKS;
  }
}

let daftarTugas = muatData();

function simpanData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarTugas));
}

// Mengambil Topic dari tugas lama untuk migrasi data
function ambilTopicDariTugas() {
  const namaTopic = daftarTugas
    .map(function (tugas) {
      return (tugas.mataKuliah || "").trim();
    })
    .filter(function (nama) {
      return nama !== "";
    });

  return [...new Set(
    namaTopic.map(function (nama) {
      return nama.toLowerCase();
    })
  )].map(function (nama) {
    return namaTopic.find(function (item) {
      return item.toLowerCase() === nama;
    });
  });
}

// Memuat daftar Topic secara terpisah
function muatTopic() {
  const tersimpan = localStorage.getItem(TOPIC_STORAGE_KEY);

  if (tersimpan !== null) {
    try {
      const data = JSON.parse(tersimpan);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return [];
    }
  }

  // Jika belum ada penyimpanan Topic, ambil dari tugas lama
  const topicLama = ambilTopicDariTugas();

  localStorage.setItem(
    TOPIC_STORAGE_KEY,
    JSON.stringify(topicLama)
  );

  return topicLama;
}

let daftarTopic = muatTopic();

function simpanTopic() {
  localStorage.setItem(
    TOPIC_STORAGE_KEY,
    JSON.stringify(daftarTopic)
  );
}

let filterAktif = "semua";
let topicAktif = "";
let pencarianTugas = "";

// ==============================
// 2. MENGAMBIL ELEMEN HTML
// ==============================

const topicPage = document.querySelector("#topic-page");
const detailPage = document.querySelector("#detail-page");
const topicList = document.querySelector("#topic-list");
const detailTitle = document.querySelector("#detail-title");
const btnBack = document.querySelector("#btn-back");

// Elemen tambah Topic
const btnAddTopic = document.querySelector("#btn-add-topic");
const topicForm = document.querySelector("#topic-form");
const topicName = document.querySelector("#topic-name");
const topicError = document.querySelector("#topic-error");
const btnCancelTopic = document.querySelector("#btn-cancel-topic");

// Elemen tugas
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoDeadline = document.querySelector("#todo-deadline");
const todoCourse = document.querySelector("#todo-course");
const todoList = document.querySelector("#todo-list");
const formError = document.querySelector("#form-error");
const todoSearch = document.querySelector("#todo-search");

const sisaTugasEl = document.querySelector("#sisa-tugas");
const filterGroup = document.querySelector("#filter-group");
const btnClearDone = document.querySelector("#btn-clear-done");

// ==============================
// 3. FUNGSI BANTU
// ==============================

function formatDeadline(isoDate) {
  if (!isoDate) return "";

  const [tahun, bulanAngka, tanggal] = isoDate.split("-");

  const namaBulan = [
    "Jan", "Feb", "Mar", "Apr",
    "Mei", "Jun", "Jul", "Agu",
    "Sep", "Okt", "Nov", "Des"
  ];

  return tanggal + " " +
    (namaBulan[parseInt(bulanAngka, 10) - 1] || bulanAngka) +
    " " + tahun;
}

function isOverdue(isoDate, selesai) {
  if (!isoDate || selesai) return false;

  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);

  return new Date(isoDate + "T00:00:00") < hariIni;
}

// ==============================
// 4. MENAMBAHKAN TOPIC BARU
// ==============================

// Membuka form tambah Topic
btnAddTopic.addEventListener("click", function () {
  topicForm.hidden = false;
  topicName.focus();
});

// Menyimpan Topic baru
topicForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const namaBaru = topicName.value.trim();

  if (namaBaru === "") {
    topicError.textContent = "Nama mata kuliah tidak boleh kosong.";
    topicName.focus();
    return;
  }

  const sudahAda = daftarTopic.some(function (nama) {
    return nama.toLowerCase() === namaBaru.toLowerCase();
  });

  if (sudahAda) {
    topicError.textContent = "Topic tersebut sudah tersedia.";
    topicName.focus();
    return;
  }

  daftarTopic.push(namaBaru);

  simpanTopic();
  renderTopic();
  // Tombol Hapus Topic
const btnHapus = document.createElement("button");
btnHapus.type = "button";
btnHapus.className = "btn-delete-topic";
btnHapus.textContent = "Hapus";

btnHapus.addEventListener("click", function () {
  hapusTopic(namaTopic);
});

  topicForm.reset();
  topicForm.hidden = true;
  topicError.textContent = "";
});

// Membatalkan penambahan Topic
btnCancelTopic.addEventListener("click", function () {
  topicForm.reset();
  topicForm.hidden = true;
  topicError.textContent = "";
});

// Menghilangkan pesan error saat mengetik
topicName.addEventListener("input", function () {
  topicError.textContent = "";
});

// ==============================
// 5. MENAMPILKAN HALAMAN TOPIC
// ==============================


function renderTopic() {
  topicList.innerHTML = "";

  if (daftarTopic.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent =
      "Belum ada Topic. Klik Add New Topic untuk menambahkan mata kuliah.";

    topicList.appendChild(empty);
    return;
  }

  daftarTopic.forEach(function (namaTopic) {
    const tugasTopic = daftarTugas.filter(function (tugas) {
      return (tugas.mataKuliah || "").toLowerCase() ===
        namaTopic.toLowerCase();
    });

    const jumlahAktif = tugasTopic.filter(function (tugas) {
      return !tugas.selesai;
    }).length;

    const card = document.createElement("div");
    card.className = "topic-card";

    const info = document.createElement("div");
    info.className = "topic-info";

    const judul = document.createElement("h3");
    judul.textContent = namaTopic;

    const jumlah = document.createElement("p");
    jumlah.textContent =
      tugasTopic.length + " tugas • " +
      jumlahAktif + " belum selesai";

    info.appendChild(judul);
    info.appendChild(jumlah);

    const actions = document.createElement("div");
    actions.className = "topic-actions";

    // Tombol Buka
    const btnBuka = document.createElement("button");
    btnBuka.type = "button";
    btnBuka.className = "btn-open-topic";
    btnBuka.textContent = "Buka";

    btnBuka.addEventListener("click", function () {
      bukaTopic(namaTopic);
    });

    // Tombol Edit
    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.className = "btn-edit-topic";
    btnEdit.textContent = "Edit";

    btnEdit.addEventListener("click", function () {
      editTopic(namaTopic);
    });

    // Tombol Hapus
    const btnHapus = document.createElement("button");
    btnHapus.type = "button";
    btnHapus.className = "btn-delete-topic";
    btnHapus.textContent = "Hapus";

    btnHapus.addEventListener("click", function () {
      hapusTopic(namaTopic);
    });

    // Memasukkan semua tombol ke kartu
    actions.appendChild(btnBuka);
    actions.appendChild(btnEdit);
    actions.appendChild(btnHapus);

    card.appendChild(info);
    card.appendChild(actions);

    topicList.appendChild(card);
  });
}


// ==============================
// 6. MEMBUKA DETAIL TOPIC
// ==============================

function bukaTopic(namaTopic) {
  topicAktif = namaTopic;
  filterAktif = "semua";
  pencarianTugas = "";
  todoSearch.value = "";

  topicPage.hidden = true;
  detailPage.hidden = false;

  detailTitle.textContent = namaTopic;

  todoCourse.value = namaTopic;
  todoCourse.readOnly = true;

  filterGroup.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.classList.toggle(
      "active",
      btn.getAttribute("data-filter") === "semua"
    );
  });

  renderTugas();
}

function kembaliKeTopic() {
  topicAktif = "";

  detailPage.hidden = true;
  topicPage.hidden = false;

  todoCourse.readOnly = false;

  renderTopic();
}

btnBack.addEventListener("click", kembaliKeTopic);


// ==============================
// 7. MENGEDIT NAMA TOPIC
// ==============================

function editTopic(namaLama) {
  const namaBaru = prompt("Masukkan nama Topic baru:", namaLama);

  if (namaBaru === null) return;

  const namaBersih = namaBaru.trim();

  if (namaBersih === "") {
    alert("Nama Topic tidak boleh kosong.");
    return;
  }

  const sudahAda = daftarTopic.some(function (nama) {
    return nama.toLowerCase() === namaBersih.toLowerCase() &&
      nama.toLowerCase() !== namaLama.toLowerCase();
  });

  if (sudahAda) {
    alert("Topic dengan nama tersebut sudah ada.");
    return;
  }

  // Mengubah nama Topic
  daftarTopic = daftarTopic.map(function (nama) {
    return nama.toLowerCase() === namaLama.toLowerCase()
      ? namaBersih
      : nama;
  });

  // Mengubah mata kuliah pada tugas terkait
  daftarTugas.forEach(function (tugas) {
    if ((tugas.mataKuliah || "").toLowerCase() ===
        namaLama.toLowerCase()) {
      tugas.mataKuliah = namaBersih;
    }
  });

  simpanTopic();
  simpanData();
  renderTopic();
}

// ==============================
// 7B. MENGHAPUS TOPIC
// ==============================

function hapusTopic(namaTopic) {
  const konfirmasi = confirm(
    'Apakah kamu yakin ingin menghapus Topic "' +
    namaTopic +
    '" beserta seluruh tugas di dalamnya?'
  );

  if (!konfirmasi) return;

  // Menghapus Topic dari daftar
  daftarTopic = daftarTopic.filter(function (nama) {
    return nama.toLowerCase() !== namaTopic.toLowerCase();
  });

  // Menghapus seluruh tugas milik Topic tersebut
  daftarTugas = daftarTugas.filter(function (tugas) {
    return (tugas.mataKuliah || "").toLowerCase() !==
      namaTopic.toLowerCase();
  });

  simpanTopic();
  simpanData();
  renderTopic();

}


// ==============================
// 8. MENAMPILKAN DAFTAR TUGAS
// ==============================

function renderTugas() {
  const tugasTopic = daftarTugas.filter(function (tugas) {
    return (tugas.mataKuliah || "").toLowerCase() ===
      topicAktif.toLowerCase();
  });

  const jumlahAktif = tugasTopic.filter(function (tugas) {
    return !tugas.selesai;
  }).length;

  sisaTugasEl.textContent = jumlahAktif + " tersisa";

  // Filter berdasarkan status tugas
const hasilFilter = tugasTopic.filter(function (tugas) {
  if (filterAktif === "aktif") return !tugas.selesai;
  if (filterAktif === "selesai") return tugas.selesai;
  return true;
});

// Filter berdasarkan kata pencarian
const kataKunci = pencarianTugas.toLowerCase().trim();

const tampil = hasilFilter.filter(function (tugas) {
  return tugas.judul.toLowerCase().includes(kataKunci);
});

  todoList.innerHTML = "";

  if (tampil.length === 0) {
  const empty = document.createElement("li");
  empty.className = "empty-state";

  empty.textContent = pencarianTugas.trim() !== ""
    ? "Tugas tidak ditemukan."
    : "Belum ada tugas pada kategori ini.";

  todoList.appendChild(empty);
  return;
}

  tampil.forEach(function (tugas) {
    const prioKey = tugas.prioritas.toLowerCase();

    const li = document.createElement("li");
    li.className = "todo-item prio-" +
      prioKey + (tugas.selesai ? " selesai" : "");

    function toggleSelesai() {
      tugas.selesai = !tugas.selesai;
      simpanData();
      renderTugas();
      renderTopic();
    }

    const btnSelesai = document.createElement("button");
    btnSelesai.type = "button";
    btnSelesai.className = "btn-selesai";
    btnSelesai.setAttribute("aria-pressed", String(tugas.selesai));
    btnSelesai.setAttribute(
      "aria-label",
      (tugas.selesai ? "Batalkan selesai: " : "Tandai selesai: ") +
      tugas.judul
    );

    btnSelesai.title = tugas.selesai
      ? "Batalkan selesai"
      : "Tandai selesai";

    btnSelesai.innerHTML =
      '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>';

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

    if (tugas.mataKuliah) {
      const course = document.createElement("span");
      course.className = "course-badge";
      course.textContent = "Mata Kuliah: " + tugas.mataKuliah;
      meta.appendChild(course);
    }

    if (tugas.deadline) {
      const lewat = isOverdue(tugas.deadline, tugas.selesai);

      const dl = document.createElement("span");
      dl.className = "deadline-badge" +
        (lewat ? " overdue" : "");

      dl.textContent = "Deadline: " +
        formatDeadline(tugas.deadline) +
        (lewat ? " (Lewat)" : "");

      meta.appendChild(dl);
    }

    left.appendChild(title);
    left.appendChild(meta);

    const btnHapus = document.createElement("button");
    btnHapus.type = "button";
    btnHapus.className = "btn-hapus";
    btnHapus.textContent = "Hapus";

    btnHapus.addEventListener("click", function () {
      daftarTugas = daftarTugas.filter(function (item) {
        return item.id !== tugas.id;
      });

      simpanData();
      renderTugas();
      renderTopic();
    });

    li.appendChild(btnSelesai);
    li.appendChild(left);
    li.appendChild(btnHapus);

    todoList.appendChild(li);
  });
}

// ==============================
// 9. MENAMBAHKAN TUGAS
// ==============================

todoForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const judul = todoInput.value.trim();
  const mataKuliah = topicAktif || todoCourse.value.trim();

  const radioTerpilih = document.querySelector(
    'input[name="prioritas"]:checked'
  );

  if (judul === "") {
    formError.textContent = "Nama tugas tidak boleh kosong.";
    todoInput.focus();
    return;
  }

  if (mataKuliah === "") {
    formError.textContent = "Mata kuliah harus diisi.";
    todoCourse.focus();
    return;
  }

  formError.textContent = "";

  daftarTugas.unshift({
    id: Date.now(),
    judul: judul,
    mataKuliah: mataKuliah,
    prioritas: radioTerpilih ? radioTerpilih.value : "Sedang",
    deadline: todoDeadline.value || "",
    selesai: false
  });

  simpanData();

  todoInput.value = "";
  todoCourse.value = mataKuliah;
  todoDeadline.value = "";

  renderTugas();
  renderTopic();
});

todoInput.addEventListener("input", function () {
  formError.textContent = "";
});

todoCourse.addEventListener("input", function () {
  formError.textContent = "";
});

// ==============================
// PENCARIAN TUGAS
// ==============================

todoSearch.addEventListener("input", function () {
  pencarianTugas = todoSearch.value;
  renderTugas();
});

// ==============================
// 10. FILTER TUGAS
// ==============================

filterGroup.addEventListener("click", function (event) {
  const btn = event.target.closest(".filter-btn");

  if (!btn) return;

  filterAktif = btn.getAttribute("data-filter");

  filterGroup.querySelectorAll(".filter-btn").forEach(function (b) {
    b.classList.toggle("active", b === btn);
  });

  renderTugas();
});

// ==============================
// 11. MENGHAPUS TUGAS SELESAI
// ==============================

btnClearDone.addEventListener("click", function () {
  daftarTugas = daftarTugas.filter(function (tugas) {
    return !(
      (tugas.mataKuliah || "").toLowerCase() ===
      topicAktif.toLowerCase() && tugas.selesai
    );
  });

  simpanData();
  renderTugas();
  renderTopic();
});

// ==============================
// 12. DARK MODE
// ==============================

const themeButtons = document.querySelectorAll(".btn-theme");

function terapkanTema(tema) {
  if (tema === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }

  themeButtons.forEach(function (btn) {
    btn.textContent = tema === "dark" ? "☀️" : "🌙";

    btn.title = tema === "dark"
      ? "Ganti ke Light Mode"
      : "Ganti ke Dark Mode";
  });
}

// Mengambil tema yang tersimpan
const temaTersimpan = localStorage.getItem("todo_theme_v1") || "light";

terapkanTema(temaTersimpan);

// Mengganti tema saat tombol diklik
themeButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    const temaSekarang =
      document.documentElement.getAttribute("data-theme");

    const temaBaru = temaSekarang === "dark" ? "light" : "dark";

    localStorage.setItem("todo_theme_v1", temaBaru);
    terapkanTema(temaBaru);
  });
});

// ==============================
// 13. TAMPILAN AWAL
// ==============================

renderTopic();
