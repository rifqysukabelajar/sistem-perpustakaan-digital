const buku = [];
const anggota = [];
const petugas = [];

const tbodyBuku = document.querySelector("#tabel-buku-body");
const tbodyAnggota = document.querySelector("#tabel-anggota-body");
const tbodyPetugas = document.querySelector("#tabel-petugas-body");

// Mengambil data buku langsung dari baris tabel HTML.
function ambilDataBuku() {
  if (!tbodyBuku) return;

  const barisBuku = tbodyBuku.querySelectorAll("tr");

  barisBuku.forEach((row) => {
    const kolom = row.querySelectorAll("td");

    if (kolom.length < 8) return;

    buku.push({
      id: Number(kolom[0].textContent.trim()),
      judul: kolom[1].textContent.trim(),
      isbn: kolom[2].textContent.trim(),
      kategori: kolom[3].textContent.trim(),
      penerbit: kolom[4].textContent.trim(),
      penulis: kolom[5].textContent.trim(),
      stok: Number(row.dataset.stok),
    });
  });
}

// Mengambil data anggota dari tabel HTML.
function ambilDataAnggota() {
  if (!tbodyAnggota) return;

  const barisAnggota = tbodyAnggota.querySelectorAll("tr");

  barisAnggota.forEach((row) => {
    const kolom = row.querySelectorAll("td");

    if (kolom.length < 4) return;

    anggota.push({
      id: Number(kolom[0].textContent.trim()),
      nama: kolom[1].textContent.trim(),
      email: kolom[2].textContent.trim(),
    });
  });
}

// Mengambil data petugas dari tabel HTML.
function ambilDataPetugas() {
  if (!tbodyPetugas) return;

  const barisPetugas = tbodyPetugas.querySelectorAll("tr");

  barisPetugas.forEach((row) => {
    const kolom = row.querySelectorAll("td");

    if (kolom.length < 4) return;

    petugas.push({
      id: Number(kolom[0].textContent.trim()),
      nama: kolom[1].textContent.trim(),
      peran: kolom[2].textContent.trim(),
    });
  });
}

// Jalankan pembacaan data awal.
ambilDataBuku();
ambilDataAnggota();
ambilDataPetugas();

// Pakai data tersimpan + data baru dari formulir (kalau ada).
[
  ["buku", buku],
  ["anggota", anggota],
  ["petugas", petugas],
].forEach(([kunci, daftar]) => {
  if (!document.querySelector(`#tabel-${kunci}-body`)) return;
  daftar.splice(0, daftar.length, ...muatData(kunci, [...daftar], idAngka));
});

console.log("Data awal berhasil dibaca dari HTML.");
console.table(buku);
console.table(anggota);
console.table(petugas);

/* Menampilkan ulang data buku ke tabel HTML. 
Termasuk atribut data-stok pada setiap baris. */

function renderBuku() {
  if (!tbodyBuku) return;

  simpanData("buku", buku);

  const keyword =
    document.querySelector("#cari-buku")?.value.trim().toLowerCase() || "";

  const kategori = document.querySelector("#filter-kategori")?.value || "";

  const hasilFilter = buku.filter((item) => {
    const cocokKeyword =
      item.judul.toLowerCase().includes(keyword) ||
      item.penulis.toLowerCase().includes(keyword) ||
      item.isbn.toLowerCase().includes(keyword);

    const cocokKategori = kategori === "" || item.kategori === kategori;

    return cocokKeyword && cocokKategori;
  });

  tbodyBuku.innerHTML = hasilFilter
    .map(
      (item) => `
    <tr data-stok="${item.stok}">
      <td>${item.id}</td>

      <td>
        <strong>${escapeHTML(item.judul)}</strong>
      </td>

      <td>${escapeHTML(item.isbn)}</td>

      <td>
        <span class="badge badge-kat">
          ${escapeHTML(item.kategori)}
        </span>
      </td>

      <td>${escapeHTML(item.penerbit)}</td>

      <td>${escapeHTML(item.penulis)}</td>

      <td class="stok-buku">${item.stok}</td>

      <td>
        <button class="btn btn-sm btn-outline-primary btn-detail"
          data-action="detail" data-id="${item.id}">
          Detail
        </button>

        <button class="btn btn-sm btn-outline-secondary btn-ubah"
          data-action="ubah" data-id="${item.id}">
          Ubah
        </button>

        <button class="btn btn-sm btn-outline-danger btn-hapus"
          data-action="hapus" data-id="${item.id}">
          Hapus
        </button>
      </td>
    </tr>
  `,
    )
    .join("");

  console.log("[SEARCH BUKU]", {
    keyword,
    kategori,
    jumlahHasil: hasilFilter.length,
  });
}

/* Menampilkan ulang data anggota ke tabel HTML. */
function renderAnggota() {
  if (!tbodyAnggota) return;

  simpanData("anggota", anggota);

  const keyword =
    document.querySelector("#cari-anggota")?.value.trim().toLowerCase() || "";

  const hasilFilter = anggota.filter((item) => {
    return (
      item.nama.toLowerCase().includes(keyword) ||
      item.email.toLowerCase().includes(keyword)
    );
  });

  tbodyAnggota.innerHTML = hasilFilter
    .map(
      (item) => `
    <tr>
      <td>${item.id}</td>

      <td>
        <strong>${escapeHTML(item.nama)}</strong>
      </td>

      <td>${escapeHTML(item.email)}</td>

      <td>
        <button class="btn btn-sm btn-outline-primary btn-detail"
          data-action="detail" data-id="${item.id}">
          Detail
        </button>

        <button class="btn btn-sm btn-outline-secondary btn-ubah"
          data-action="ubah" data-id="${item.id}">
          Ubah
        </button>

        <button class="btn btn-sm btn-outline-danger btn-hapus"
          data-action="hapus" data-id="${item.id}">
          Hapus
        </button>
      </td>
    </tr>
  `,
    )
    .join("");

  console.log("[SEARCH ANGGOTA]", {
    keyword,
    jumlahHasil: hasilFilter.length,
  });
}

/* Menampilkan ulang data petugas ke tabel HTML. */

function renderPetugas() {
  if (!tbodyPetugas) return;

  simpanData("petugas", petugas);

  const keyword =
    document.querySelector("#cari-petugas")?.value.trim().toLowerCase() || "";

  const hasilFilter = petugas.filter((item) => {
    return item.nama.toLowerCase().includes(keyword);
  });

  tbodyPetugas.innerHTML = hasilFilter
    .map(
      (item) => `
    <tr>
      <td>${item.id}</td>

      <td>
        <strong>${escapeHTML(item.nama)}</strong>
      </td>

      <td>
        <span class="badge badge-role">
          ${escapeHTML(item.peran)}
        </span>
      </td>

      <td>
        <button class="btn btn-sm btn-outline-primary btn-detail"
          data-action="detail" data-id="${item.id}">
          Detail
        </button>

        <button class="btn btn-sm btn-outline-secondary btn-ubah"
          data-action="ubah" data-id="${item.id}">
          Ubah
        </button>

        <button class="btn btn-sm btn-outline-danger btn-hapus"
          data-action="hapus" data-id="${item.id}">
          Hapus
        </button>
      </td>
    </tr>
  `,
    )
    .join("");

  console.log("[SEARCH PETUGAS]", {
    keyword,
    jumlahHasil: hasilFilter.length,
  });
}

// Render pertama kali setelah data dibaca dari HTML.
renderBuku();
renderAnggota();
renderPetugas();

/* Menampilkan informasi data menggunakan modal Bootstrap. */

function tampilkanDetail(jenis, id) {
  let data;
  let judul;

  if (jenis === "buku") {
    data = buku.find((item) => item.id === id);
    judul = "Detail Buku";
  } else if (jenis === "anggota") {
    data = anggota.find((item) => item.id === id);
    judul = "Detail Anggota";
  } else {
    data = petugas.find((item) => item.id === id);
    judul = "Detail Petugas";
  }

  if (!data) return;

  judulDetail.textContent = judul;

  let isi = "";

  Object.entries(data).forEach(([key, value]) => {
    const label = {
      id: "ID",
      judul: "Judul",
      isbn: "ISBN",
      kategori: "Kategori",
      penerbit: "Penerbit",
      penulis: "Penulis",
      stok: "Stok",
      nama: "Nama",
      email: "Email",
      peran: "Peran",
    };

    isi += `
      <div class="row mb-2">
        <div class="col-4 fw-semibold">
          ${label[key] || key}
        </div>

        <div class="col-8">
          ${escapeHTML(value)}
        </div>
      </div>
    `;
  });

  isiDetail.innerHTML = isi;

  if (modalDetail) {
    modalDetail.show();
  } else {
    alert(isiDetail.textContent);
  }

  console.log(`[DETAIL ${jenis.toUpperCase()}]`, data);
}

/* Membuat modal Bootstrap secara dinamis.
   Modal menampilkan data sebelumnya dan menyimpan perubahan.
*/

let modalEditElement = null;
let modalEdit = null;
let dataSedangDiedit = null;

function buatModalEdit() {
  if (modalEditElement) return;

  modalEditElement = document.createElement("div");

  modalEditElement.className = "modal fade";
  modalEditElement.id = "modal-edit";
  modalEditElement.tabIndex = -1;

  modalEditElement.innerHTML = `
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">

        <form id="form-edit">

          <div class="modal-header">
            <h5 class="modal-title" id="judul-edit">
              Ubah Data
            </h5>

            <button type="button" class="btn-close"
              data-bs-dismiss="modal" aria-label="Tutup">
            </button>
          </div>

          <div class="modal-body" id="isi-form-edit">
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary"
              data-bs-dismiss="modal">
              Batal
            </button>

            <button type="submit" class="btn btn-primary">
              Simpan Perubahan
            </button>
          </div>

        </form>

      </div>
    </div>
  `;

  document.body.appendChild(modalEditElement);

  modalEdit = bootstrap.Modal.getOrCreateInstance(modalEditElement);

  document
    .querySelector("#form-edit")
    .addEventListener("submit", simpanPerubahan);
}

// Membuka modal edit sesuai jenis data.
function bukaModalEdit(jenis, id) {
  buatModalEdit();

  let data;

  if (jenis === "buku") {
    data = buku.find((item) => item.id === id);
  } else if (jenis === "anggota") {
    data = anggota.find((item) => item.id === id);
  } else {
    data = petugas.find((item) => item.id === id);
  }

  if (!data) return;

  dataSedangDiedit = { jenis, id };

  document.querySelector("#judul-edit").textContent = `Ubah Data ${jenis}`;

  const konfigurasi = {
    buku: [
      ["judul", "Judul Buku", "text"],
      ["isbn", "ISBN", "text"],
      ["kategori", "Kategori", "text"],
      ["penerbit", "Penerbit", "text"],
      ["penulis", "Penulis", "text"],
      ["stok", "Stok Buku", "number"],
    ],

    anggota: [
      ["nama", "Nama Anggota", "text"],
      ["email", "Email", "email"],
    ],

    petugas: [
      ["nama", "Nama Petugas", "text"],
      ["peran", "Peran Petugas", "text"],
    ],
  };

  const isiForm = document.querySelector("#isi-form-edit");

  isiForm.innerHTML = konfigurasi[jenis]
    .map(
      ([key, label, type]) => `
    <div class="mb-3">
      <label for="edit-${key}" class="form-label">
        ${label}
      </label>

      <input
        type="${type}"
        class="form-control"
        id="edit-${key}"
        name="${key}"
        value="${escapeHTML(data[key])}"
        ${type === "number" ? 'min="0" step="1"' : ""}
        required
      >
    </div>
  `,
    )
    .join("");

  modalEdit.show();

  console.log(`[EDIT DIBUKA ${jenis.toUpperCase()}]`, data);
}

// Menyimpan perubahan dari modal edit.
function simpanPerubahan(event) {
  event.preventDefault();

  if (!dataSedangDiedit) return;

  const { jenis, id } = dataSedangDiedit;
  const form = event.target;

  const formData = new FormData(form);
  const perubahan = Object.fromEntries(formData.entries());

  let dataLama;
  let dataTujuan;

  if (jenis === "buku") {
    dataTujuan = buku;
    dataLama = buku.find((item) => item.id === id);

    perubahan.stok = Number(perubahan.stok);

    if (!Number.isInteger(perubahan.stok) || perubahan.stok < 0) {
      tampilkanNotifikasi(
        "Stok harus berupa angka bulat dan tidak negatif.",
        "danger",
      );
      return;
    }

    // Mencegah ISBN yang sama pada buku lain.
    const isbnDuplikat = buku.some(
      (item) =>
        item.id !== id &&
        item.isbn.toLowerCase() === perubahan.isbn.trim().toLowerCase(),
    );

    if (isbnDuplikat) {
      tampilkanNotifikasi("ISBN sudah digunakan oleh buku lain.", "danger");
      return;
    }

    perubahan.isbn = perubahan.isbn.trim();
  } else if (jenis === "anggota") {
    dataTujuan = anggota;
    dataLama = anggota.find((item) => item.id === id);

    // Mencegah email yang sama pada anggota lain.
    const emailDuplikat = anggota.some(
      (item) =>
        item.id !== id &&
        item.email.toLowerCase() === perubahan.email.trim().toLowerCase(),
    );

    if (emailDuplikat) {
      tampilkanNotifikasi("Email sudah digunakan anggota lain.", "danger");
      return;
    }

    perubahan.email = perubahan.email.trim();
  } else {
    dataTujuan = petugas;
    dataLama = petugas.find((item) => item.id === id);
  }

  if (!dataLama) return;

  // Mengganti data lama dengan data baru.
  Object.keys(perubahan).forEach((key) => {
    dataLama[key] = perubahan[key].trim
      ? perubahan[key].trim()
      : perubahan[key];
  });

  if (jenis === "buku") {
    renderBuku();
  } else if (jenis === "anggota") {
    renderAnggota();
  } else {
    renderPetugas();
  }

  console.log(`[UPDATE ${jenis.toUpperCase()}]`, dataLama);

  modalEdit.hide();

  tampilkanNotifikasi(`Data ${jenis} berhasil diperbarui.`, "success");

  dataSedangDiedit = null;
}

/* Meminta konfirmasi sebelum menghapus data. */

function hapusData(jenis, id) {
  let data;
  let dataTujuan;

  if (jenis === "buku") {
    dataTujuan = buku;
  } else if (jenis === "anggota") {
    dataTujuan = anggota;
  } else {
    dataTujuan = petugas;
  }

  data = dataTujuan.find((item) => item.id === id);

  if (!data) return;

  const konfirmasi = confirm(
    `Apakah lu yakin ingin menghapus data ini?\n\n` +
      `${data.judul || data.nama}`,
  );

  if (!konfirmasi) {
    console.log(`[DELETE DIBATALKAN ${jenis.toUpperCase()}]`, data);
    return;
  }

  const index = dataTujuan.findIndex((item) => item.id === id);

  dataTujuan.splice(index, 1);

  if (jenis === "buku") {
    renderBuku();
  } else if (jenis === "anggota") {
    renderAnggota();
  } else {
    renderPetugas();
  }

  console.log(`[DELETE ${jenis.toUpperCase()}]`, data);

  tampilkanNotifikasi(`Data ${jenis} berhasil dihapus.`, "success");
}

/* Mengelola tombol Detail, Ubah, dan Hapus.
   Event delegation tetap berjalan meskipun tabel dirender ulang. */

function pasangEventTabel(tbody, jenis) {
  if (!tbody) return;

  tbody.addEventListener("click", (event) => {
    const tombol = event.target.closest("button[data-action]");

    if (!tombol) return;

    const aksi = tombol.dataset.action;
    const id = Number(tombol.dataset.id);

    if (aksi === "detail") {
      tampilkanDetail(jenis, id);
    }

    if (aksi === "ubah") {
      bukaModalEdit(jenis, id);
    }

    if (aksi === "hapus") {
      hapusData(jenis, id);
    }
  });
}

pasangEventTabel(tbodyBuku, "buku");
pasangEventTabel(tbodyAnggota, "anggota");
pasangEventTabel(tbodyPetugas, "petugas");

/* Memperbarui tampilan tabel berdasarkan input pengguna. */

document.querySelector("#cari-buku")?.addEventListener("input", renderBuku);

document
  .querySelector("#filter-kategori")
  ?.addEventListener("change", renderBuku);

document
  .querySelector("#cari-anggota")
  ?.addEventListener("input", renderAnggota);

document
  .querySelector("#cari-petugas")
  ?.addEventListener("input", renderPetugas);

console.log("Sistem Koleksi Buku berhasil dijalankan.");
