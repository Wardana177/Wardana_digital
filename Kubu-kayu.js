// Kubu-kayu.js
const catalogItems = [
  {
    judul: "Meja Makan Jati Minimalis",
    kategori: "meja",
    harga: "Rp6.500.000",
    deskripsi: "Kayu jati solid 160x80 cm dengan finishing matte oil tahan air.",
    warna: "#8b5e3c"
  },
  {
    judul: "Kursi Santai Rangka Mahoni",
    kategori: "kursi",
    harga: "Rp1.250.000",
    deskripsi: "Desain ergonomis dengan anyaman rotan sintetis halus.",
    warna: "#a47551"
  },
  {
    judul: "Lemari Pakaian 2 Pintu",
    kategori: "lemari",
    harga: "Rp5.800.000",
    deskripsi: "Dilengkapi engsel soft-close dan sekat laci dalam.",
    warna: "#6f4e37"
  },
  {
    judul: "Proyek: Interior Kafe Kopi Senja",
    kategori: "portofolio",
    harga: "Custom Project",
    deskripsi: "Pengerjaan 12 set meja-kursi bar dan rak dinding kayu suar di Singaraja.",
    warna: "#4f3524"
  },
  {
    judul: "Meja Kerja Floating",
    kategori: "meja",
    harga: "Rp2.100.000",
    deskripsi: "Hemat ruang dengan dua laci tersembunyi untuk kabel dan alat tulis.",
    warna: "#7f5539"
  },
  {
    judul: "Proyek: Kitchen Set Villa Ubud",
    kategori: "portofolio",
    harga: "Custom Project",
    deskripsi: "Kitchen set full kayu jati kombinasi top table batu alam.",
    warna: "#5c4033"
  }
];

// Ganti nilai di bawah dengan nomor WhatsApp aktif (format kode negara + nomor, tanpa '+' atau spasi)
const WHATSAPP_NUMBER = "6281234567890";

const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");
const catalogGrid = document.getElementById("catalog-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const quoteForm = document.getElementById("quote-form");
const layananSelect = document.getElementById("layanan");
const formFeedback = document.getElementById("form-feedback");

// Menjaga agar toggle menu aman jika header tidak ada pada halaman tertentu
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

// Merender kartu katalog menggunakan DOM API agar terhindar dari XSS (Cross-Site Scripting)
function renderCatalog(filter = "semua") {
  if (!catalogGrid) return;
  catalogGrid.innerHTML = "";
  const filtered =
    filter === "semua"
      ? catalogItems
      : catalogItems.filter((item) => item.kategori === filter);

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";

    const thumb = document.createElement("div");
    thumb.className = "product-thumb";
    thumb.style.backgroundColor = item.warna;
    thumb.textContent = item.judul;

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = item.kategori;

    const title = document.createElement("h3");
    title.textContent = item.judul;

    const desc = document.createElement("p");
    desc.textContent = item.deskripsi;

    const price = document.createElement("strong");
    price.textContent = item.harga;

    card.append(thumb, badge, title, desc, price);
    catalogGrid.appendChild(card);
  });
}

// Fitur katalog hanya diaktifkan saat elemen #catalog-grid tersedia di halaman aktif
if (catalogGrid && filterButtons.length > 0) {
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderCatalog(btn.dataset.filter);
    });
  });
  renderCatalog();
}

// Fitur form estimasi dengan pengalihan ke WhatsApp
if (quoteForm && layananSelect) {
  document.querySelectorAll("[data-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      layananSelect.value = btn.dataset.service;
      quoteForm.scrollIntoView({ behavior: "smooth" });
    });
  });

  quoteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const namaInput = document.getElementById("nama");
    const catatanInput = document.getElementById("catatan");
    const nama = namaInput ? namaInput.value.trim() : "";
    const layanan = layananSelect.value;
    const catatan = catatanInput ? catatanInput.value.trim() : "";

    if (!nama || !catatan) {
      if (formFeedback) {
        formFeedback.textContent = "Mohon isi nama lengkap dan kebutuhan/ukuran terlebih dahulu.";
      }
      return;
    }

    const pesan = [
      "Halo Kubu Kayu, saya ingin minta estimasi:",
      `Nama: ${nama}`,
      `Layanan: ${layanan}`,
      `Kebutuhan / Ukuran: ${catatan}`
    ].join("\n");

    // Menyandikan teks agar karakter khusus dan baris baru aman di dalam URL
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(pesan)}`;

    if (formFeedback) {
      formFeedback.textContent = "Mengalihkan ke WhatsApp dengan detail permintaan Anda...";
    }

    // Menggunakan noopener dan noreferrer agar tab baru tidak dapat mengakses window.opener
    window.open(waUrl, "_blank", "noopener,noreferrer");
    quoteForm.reset();
  });
}s