/* ===== HALAMAN FORMULIR ===== */
const nilai = (id) => document.querySelector(id).value.trim();

// Data yang sudah tersimpan + yang masih antre.
const semua = (kunci) => [
  ...(bacaData(kunci) || []),
  ...(bacaData("baru_" + kunci) || []),
];

const sudahAda = (kunci, field, isi) =>
  semua(kunci).some((item) => item[field].toLowerCase() === isi.toLowerCase());

// Tambahkan anggota, petugas, dan buku baru ke pilihan form peminjaman.
function isiPilihan() {
  [
    ["#pj-anggota", "anggota"],
    ["#pj-petugas", "petugas"],
  ].forEach(([id, kunci]) => {
    const select = document.querySelector(id);
    const nama = bacaData(kunci)
      ? semua(kunci).map((item) => item.nama)
      : [
          ...[...select.options].slice(1).map((o) => o.text),
          ...semua(kunci).map((item) => item.nama),
        ];
    const terpilih = select.value;

    select.length = 1; // sisakan "Pilih ..."
    new Set(nama).forEach((n) => select.add(new Option(n, n)));
    select.value = terpilih;
  });

  const daftar = document.querySelector("#pj-buku");
  const judulHTML = [...daftar.querySelectorAll("label")].map((l) =>
    l.textContent.trim(),
  );
  const judul = bacaData("buku")
    ? semua("buku").map((b) => b.judul)
    : [...judulHTML, ...semua("buku").map((b) => b.judul)];

  daftar.innerHTML = [...new Set(judul)]
    .map(
      (j, i) => `
    <div class="form-check">
      <input class="form-check-input" type="checkbox" name="buku" value="${escapeHTML(j)}" id="pjb-${i}">
      <label class="form-check-label" for="pjb-${i}">${escapeHTML(j)}</label>
    </div>`,
    )
    .join("");
}

// Pola yang sama untuk keempat form.
function pasangForm(idForm, kunci, ambil) {
  const form = document.querySelector(idForm);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;

    const data = ambil(form);
    if (!data) return; // gagal di pengecekan tambahan

    simpanData("baru_" + kunci, [...(bacaData("baru_" + kunci) || []), data]);
    form.reset();
    form.classList.remove("was-validated");
    isiPilihan();
    tampilkanNotifikasi(`Data ${kunci} berhasil disimpan.`);
  });
}

function tolak(pesan) {
  tampilkanNotifikasi(pesan, "danger");
  return null;
}

pasangForm("#form-peminjaman", "peminjaman", (form) => {
  const buku = [...form.querySelectorAll('[name="buku"]:checked')].map(
    (c) => c.value,
  );
  if (!buku.length) return tolak("Pilih minimal satu buku.");

  return {
    tanggal: nilai("#pj-tanggal"),
    anggota: nilai("#pj-anggota"),
    petugas: nilai("#pj-petugas"),
    buku,
  };
});

pasangForm("#form-buku", "buku", () => {
  const judul = nilai("#bk-judul");
  const isbn = nilai("#bk-isbn");
  if (!judul || !isbn) return tolak("Judul dan ISBN wajib diisi.");
  if (sudahAda("buku", "isbn", isbn)) return tolak("ISBN sudah digunakan.");

  // Form belum punya kolom penulis dan stok.
  return {
    judul,
    isbn,
    kategori: nilai("#bk-kategori"),
    penerbit: nilai("#bk-penerbit"),
    penulis: "-",
    stok: 1,
  };
});

pasangForm("#form-anggota", "anggota", () => {
  const nama = nilai("#ag-nama");
  const email = nilai("#ag-email");
  if (!nama) return tolak("Nama wajib diisi.");
  if (sudahAda("anggota", "email", email))
    return tolak("Email sudah digunakan.");

  return { nama, email };
});

pasangForm("#form-petugas", "petugas", () => {
  const nama = nilai("#pt-nama");
  if (!nama) return tolak("Nama petugas wajib diisi.");

  return { nama, peran: nilai("#pt-role") };
});

isiPilihan();
