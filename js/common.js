// Mengamankan teks sebelum dimasukkan ke innerHTML.
function escapeHTML(teks) {
  return String(teks ?? "").replace(/[&<>"']/g, (karakter) => {
    const karakterHTML = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return karakterHTML[karakter];
  });
}

const modalDetailElement = document.querySelector("#modal-detail");
const modalDetail =
  modalDetailElement && window.bootstrap
    ? bootstrap.Modal.getOrCreateInstance(modalDetailElement)
    : null;

const judulDetail = document.querySelector("#judul-detail");
const isiDetail = document.querySelector("#isi-detail");

/* Menampilkan notifikasi ketika data berhasil diubah,
   dihapus, atau ketika terjadi kesalahan. */

function tampilkanNotifikasi(pesan, jenis = "success") {
  let container = document.querySelector("#toast-container");

  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container position-fixed top-0 end-0 p-3";
    container.style.zIndex = "1090";

    document.body.appendChild(container);
  }

  const warna = {
    success: "text-bg-success",
    danger: "text-bg-danger",
    warning: "text-bg-warning",
    info: "text-bg-primary",
  };

  const toastElement = document.createElement("div");

  toastElement.className = `toast align-items-center ${warna[jenis] || warna.info} border-0`;

  toastElement.setAttribute("role", "alert");
  toastElement.setAttribute("aria-live", "assertive");
  toastElement.setAttribute("aria-atomic", "true");

  toastElement.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">
        ${escapeHTML(pesan)}
      </div>

      <button type="button"
        class="btn-close btn-close-white me-2 m-auto"
        data-bs-dismiss="toast"
        aria-label="Tutup">
      </button>
    </div>
  `;

  container.appendChild(toastElement);

  if (window.bootstrap) {
    const toast = new bootstrap.Toast(toastElement, {
      delay: 3000,
    });

    toast.show();

    toastElement.addEventListener("hidden.bs.toast", () => {
      toastElement.remove();
    });
  } else {
    alert(pesan);
    toastElement.remove();
  }
}

// Simpan dan baca data di localStorage, supaya nyambung antar halaman.
function bacaData(kunci) {
  try {
    return JSON.parse(localStorage.getItem("pd_" + kunci));
  } catch {
    return null;
  }
}

function simpanData(kunci, data) {
  localStorage.setItem("pd_" + kunci, JSON.stringify(data));
}

// Gabungkan data tersimpan dengan kiriman baru dari formulir.
function muatData(kunci, dataHTML, buatId) {
  const data = bacaData(kunci) || dataHTML;

  (bacaData("baru_" + kunci) || []).forEach((item) => {
    data.push({ id: buatId(data), ...item });
  });

  simpanData(kunci, data);
  localStorage.removeItem("pd_baru_" + kunci);
  return data;
}

const idAngka = (data) => Math.max(0, ...data.map((item) => item.id)) + 1;
