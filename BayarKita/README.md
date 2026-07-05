# BayarKita 💳

Aplikasi web simulasi **pembayaran tagihan multi-layanan & isi pulsa/paket data**, dibangun sepenuhnya sebagai frontend (client-side) tanpa backend nyata. Tugas mata kuliah Pemrograman Web — fokus tampilan **Desktop** (NIM Ganjil).

> ⚠️ Ini adalah simulasi. Tidak ada uang sungguhan, tidak ada koneksi backend/API nyata. Semua data disimpan di `localStorage` browser Anda.

---

## ✨ Konsep Desain

- **Warna**: navy‑teal gelap (`#0F2C29`) sebagai warna brand, dipadukan aksen emas/amber (`#E8A33D`) yang merepresentasikan "stempel" struk pembayaran, di atas latar kertas dingin (`#F4F7F6`).
- **Tipografi**: *Plus Jakarta Sans* (judul), *Inter* (teks), *JetBrains Mono* (nominal, nomor VA, kode transaksi — supaya angka mudah dipindai, sesuai konvensi UI finansial).
- **Signature element**: motif **struk kertas** (garis putus-putus + notch setengah lingkaran) pada kartu tagihan & bukti pembayaran.
- **Layout**: sidebar persisten di desktop, bottom-tab navigation di mobile — dua layout berbeda, bukan sekadar versi ciut.

## 🚀 Cara Menjalankan

Tidak perlu instalasi atau server khusus:

1. Unduh/`clone` folder proyek ini.
2. Buka file `index.html` langsung di browser (double click), **atau**
3. (Disarankan) jalankan lewat live server agar path relatif berjalan optimal:
   ```
   npx serve .
   ```
   atau ekstensi "Live Server" di VS Code.

Tidak ada dependency yang perlu di-install — semua library (Font Awesome, QRCode.js, jsPDF, Chart.js) dimuat via CDN.

## 📂 Struktur Folder

```
BayarKita/
├── index.html          # Struktur halaman (SPA, 5 section utama)
├── css/
│   └── style.css        # Seluruh styling, tema terang/gelap, responsif, print
├── js/
│   ├── data.js           # Data simulasi (PLN, PDAM, Internet, Seminar, SPP, Provider)
│   ├── utils.js          # Formatter, validator, toast, modal & loading helper
│   ├── storage.js        # Lapisan localStorage (saldo, transaksi, tema)
│   └── app.js             # Logic utama: navigasi, alur bayar, riwayat, dsb.
└── README.md
```

## ✅ Daftar Fitur yang Diimplementasikan

**Navigasi & Struktur**
- SPA 5 section: Beranda, Bayar Tagihan, Biaya Kuliah, Pulsa & Data, Riwayat Transaksi
- Sidebar (desktop) & bottom navigation (mobile), keduanya sinkron
- Dark/Light mode toggle (tersimpan di localStorage)

**Bayar Tagihan Umum (PLN, PDAM, Internet, Seminar)**
- Form cek tagihan dengan validasi format per kategori (regex, panjang karakter)
- Loading state simulasi (800–1500ms) saat "Cek Tagihan" & "Bayar"
- Kartu hasil cek tagihan bermotif struk (nama, alamat, periode, denda, total, jatuh tempo)
- Penanganan edge case: nomor tidak ditemukan, tagihan sudah lunas

**Biaya Kuliah / SPP**
- Input NIM → validasi format → tampilkan seluruh cicilan semester (tabel + checkbox)
- Pilih beberapa cicilan sekaligus, total otomatis terhitung
- Pencarian langsung berdasarkan **kode tagihan** (kode unik per cicilan)
- Status Lunas/Belum Lunas per item, item lunas otomatis ter-disable

**Isi Pulsa & Paket Data**
- Grid provider (Telkomsel, XL, Indosat, Tri, Smartfren, Axis)
- Auto-deteksi provider dari prefix nomor HP
- Tab Pulsa vs Paket Data, nominal preset + input custom
- Preview sebelum bayar

**Metode Pembayaran (3 metode, semua alur)**
- **Virtual Account**: pilih bank, nomor VA digenerate otomatis, instruksi transfer
- **QRIS**: QR code (via `qrcode.js`) + countdown 5 menit
- **Bayar di Teller/Kasir**: kode pembayaran + daftar lokasi simulasi

**Setelah Pembayaran**
- Saldo simulasi otomatis berkurang, validasi saldo tidak cukup
- Modal bukti pembayaran/struk, bisa **dicetak** (`window.print()` + CSS `@media print`) atau **diunduh sebagai PDF** (`jsPDF`)
- Transaksi tersimpan otomatis ke `localStorage`

**Riwayat Transaksi**
- Tabel riwayat lengkap dengan filter per kategori
- Ringkasan jumlah transaksi & total pengeluaran
- Statistik distribusi pengeluaran per kategori (donut chart via Chart.js)
- Hapus riwayat dengan modal konfirmasi

**Aksesibilitas & UX**
- Semantic HTML, ARIA label pada kontrol penting, skip-link, `:focus-visible`
- Toast notification (sukses/error/info/warning)
- Validasi form real-time & on-submit dengan pesan error jelas
- Sepenuhnya responsif: desktop, tablet, mobile

## 🧩 Data Simulasi (Contoh untuk Testing)

| Kategori | Nomor Contoh |
|---|---|
| PLN | `123456789012`, `234567890123` |
| PDAM | `778812345`, `778823456` |
| Internet | `991122334`, `991233445` |
| Seminar | `SEM2026TIF01` |
| NIM (SPP) | `202310001`, `202310002`, `202310003` |
| Kode tagihan SPP | `986248962486`, `123456789011` |
| No. HP (test) | `081234567890` (Telkomsel), `085512345678` (Indosat) |

## 🛠️ Teknologi

HTML5 · CSS3 (Custom Properties, Grid, Flexbox) · Vanilla JavaScript (ES6+) · Font Awesome 6 · qrcode.js · jsPDF · Chart.js — seluruhnya via CDN, tanpa build tool/bundler.

## 📸 Screenshot

*(Tambahkan screenshot tampilan desktop & mobile di sini sebelum dikumpulkan, sesuai poin deliverables tugas.)*

## 🔗 Link Demo

*(Tambahkan link GitHub Pages / Netlify di sini jika sudah di-deploy.)*

## 🎥 Video Demo (Opsional)

*(Tambahkan link ke YouTube/Google Drive untuk video demo singkat berdurasi 2-5 menit.)*
