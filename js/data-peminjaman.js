/* ===== DATA PEMINJAMAN ===== */
const tbodyPinjam = document.querySelector("#tabel-peminjaman-body");

if (tbodyPinjam) {
  const bulan = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const modalUbah = bootstrap.Modal.getOrCreateInstance("#modal-ubah-pinjam");
  const formUbah = document.querySelector("#form-ubah-pinjam");
  let idDiubah = null;

  // "01 Des 2026" -> "2026-12-01" (format input date)
  const keISO = (teks) => {
    const [hari, bln, tahun] = teks.split(" ");
    return `${tahun}-${String(bulan.indexOf(bln) + 1).padStart(2, "0")}-${hari}`;
  };

  // "2026-12-01" -> "01 Des 2026"
  const keTampil = (iso) => {
    const [tahun, bln, hari] = iso.split("-");
    return `${hari} ${bulan[bln - 1]} ${tahun}`;
  };

  // Ambil data awal dari tabel HTML
  let peminjaman = [...tbodyPinjam.querySelectorAll("tr")].map((row) => {
    const kolom = row.querySelectorAll("td");
    return {
      id: kolom[0].textContent.trim(),
      tanggal: keISO(kolom[1].textContent.trim()),
      anggota: kolom[2].textContent.trim(),
      petugas: kolom[3].textContent.trim(),
      buku: [...kolom[4].childNodes]
        .map((n) => n.textContent.trim())
        .filter(Boolean),
    };
  });

  peminjaman = muatData("peminjaman", peminjaman, (data) => {
    const terbesar = Math.max(0, ...data.map((p) => Number(p.id.slice(2))));
    return "P-" + String(terbesar + 1).padStart(3, "0");
  });

  const daftarBuku = (item) => item.buku.map(escapeHTML).join("<br>");

  function renderPeminjaman() {
    simpanData("peminjaman", peminjaman);

    const keyword = document
      .querySelector("#cari-peminjaman")
      .value.trim()
      .toLowerCase();
    const tanggal = document.querySelector("#filter-tanggal").value;

    tbodyPinjam.innerHTML = peminjaman
      .filter(
        (item) =>
          `${item.anggota} ${item.buku.join(" ")}`
            .toLowerCase()
            .includes(keyword) &&
          (!tanggal || item.tanggal === tanggal),
      )
      .map(
        (item) => `
        <tr>
          <td>${escapeHTML(item.id)}</td>
          <td>${keTampil(item.tanggal)}</td>
          <td><strong>${escapeHTML(item.anggota)}</strong></td>
          <td>${escapeHTML(item.petugas)}</td>
          <td>${daftarBuku(item)}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary" data-action="detail" data-id="${escapeHTML(item.id)}">Detail</button>
            <button class="btn btn-sm btn-outline-secondary" data-action="ubah" data-id="${escapeHTML(item.id)}">Ubah</button>
            <button class="btn btn-sm btn-outline-danger" data-action="hapus" data-id="${escapeHTML(item.id)}">Hapus</button>
          </td>
        </tr>`,
      )
      .join("");
  }

  tbodyPinjam.addEventListener("click", (event) => {
    const tombol = event.target.closest("button[data-action]");
    if (!tombol) return;

    const item = peminjaman.find((p) => p.id === tombol.dataset.id);
    if (!item) return;

    if (tombol.dataset.action === "detail") {
      judulDetail.textContent = "Detail Peminjaman";
      isiDetail.innerHTML = [
        ["No. pinjam", escapeHTML(item.id)],
        ["Tanggal", keTampil(item.tanggal)],
        ["Anggota", escapeHTML(item.anggota)],
        ["Petugas", escapeHTML(item.petugas)],
        ["Buku", daftarBuku(item)],
      ]
        .map(
          ([label, isi]) =>
            `<div class="row mb-2"><div class="col-4 fw-semibold">${label}</div><div class="col-8">${isi}</div></div>`,
        )
        .join("");
      modalDetail.show();
    }

    if (tombol.dataset.action === "ubah") {
      idDiubah = item.id;
      formUbah.elements.tanggal.value = item.tanggal;
      formUbah.elements.anggota.value = item.anggota;
      formUbah.elements.petugas.value = item.petugas;
      formUbah.elements.buku.value = item.buku.join("\n");
      modalUbah.show();
    }

    if (
      tombol.dataset.action === "hapus" &&
      confirm(`Hapus peminjaman ${item.id} (${item.anggota})?`)
    ) {
      peminjaman = peminjaman.filter((p) => p !== item);
      renderPeminjaman();
      tampilkanNotifikasi("Data peminjaman berhasil dihapus.");
    }
  });

  formUbah.addEventListener("submit", (event) => {
    event.preventDefault();
    const item = peminjaman.find((p) => p.id === idDiubah);
    const buku = formUbah.elements.buku.value
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);
    const anggota = formUbah.elements.anggota.value.trim();
    const petugas = formUbah.elements.petugas.value.trim();

    if (!item || !anggota || !petugas || !buku.length) {
      tampilkanNotifikasi("Semua kolom wajib diisi.", "danger");
      return;
    }

    Object.assign(item, {
      tanggal: formUbah.elements.tanggal.value,
      anggota,
      petugas,
      buku,
    });
    renderPeminjaman();
    modalUbah.hide();
    tampilkanNotifikasi("Data peminjaman berhasil diperbarui.");
  });

  document
    .querySelector("#cari-peminjaman")
    .addEventListener("input", renderPeminjaman);
  document
    .querySelector("#filter-tanggal")
    .addEventListener("input", renderPeminjaman);

  renderPeminjaman();
}
