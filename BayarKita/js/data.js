/**
 * data.js
 * -----------------------------------------------------------------------
 * Seluruh data simulasi (dummy) aplikasi BayarKita.
 * Tidak ada koneksi backend/API nyata — semua di-hardcode di sini
 * sesuai ketentuan tugas (Bagian 4.2).
 * -----------------------------------------------------------------------
 */

// Saldo dompet simulasi awal user
const INITIAL_BALANCE = 2500000;

/* ------------------------------------------------------------------ */
/* ICON MAPPING — Material Symbols Outlined                            */
/* ------------------------------------------------------------------ */
const ICONS = {
  pln: "bolt",
  pdam: "water_drop",
  internet: "wifi",
  seminar: "event_seat",
  spp: "school",
  pulsa: "smartphone",
  topup: "add_circle",
  receipt: "receipt_long",
  wallet: "account_balance_wallet",
  success: "check_circle",
  error: "error",
  info: "info",
  warning: "warning",
  search: "search",
  pay: "payments",
  lock: "lock",
  print: "print",
  download: "download",
  delete: "delete",
  close: "close",
  chevron: "chevron_right",
  copy: "content_copy",
  qr: "qr_code_2",
  bank: "account_balance",
  store: "store",
  location: "location_on",
};

/* ------------------------------------------------------------------ */
/* 1. TAGIHAN LISTRIK (PLN)                                            */
/* ------------------------------------------------------------------ */
const billData = {
  pln: {
    "123456789012": {
      name: "Ayu Lestari",
      address: "Jl. Merdeka No. 12, Depok",
      period: "Juni 2026",
      base: 245000,
      fine: 0,
      dueDate: "2026-07-20",
    },
    "234567890123": {
      name: "Budi Santoso",
      address: "Jl. Kenanga No. 5, Bogor",
      period: "Juni 2026",
      base: 189500,
      fine: 15000,
      dueDate: "2026-07-15",
    },
    "345678901234": {
      name: "Citra Dewi",
      address: "Jl. Sudirman No. 88, Jakarta",
      period: "Juni 2026",
      base: 412000,
      fine: 0,
      dueDate: "2026-07-22",
    },
    "456789012345": {
      name: "Dedi Kurniawan",
      address: "Jl. Anggrek No. 3, Tangerang",
      period: "Juni 2026",
      base: 98000,
      fine: 5000,
      dueDate: "2026-07-10",
    },
    "567890123456": {
      name: "Eka Wijaya",
      address: "Jl. Melati No. 21, Bekasi",
      period: "Juni 2026",
      base: 305000,
      fine: 0,
      dueDate: "2026-07-25",
    },
  },

  /* ------------------------------------------------------------------ */
  /* 2. TAGIHAN PDAM                                                     */
  /* ------------------------------------------------------------------ */
  pdam: {
    "778812345": {
      name: "Ayu Lestari",
      address: "Jl. Merdeka No. 12, Depok",
      period: "Juni 2026",
      base: 87000,
      fine: 0,
      dueDate: "2026-07-18",
    },
    "778823456": {
      name: "Budi Santoso",
      address: "Jl. Kenanga No. 5, Bogor",
      period: "Juni 2026",
      base: 64000,
      fine: 3000,
      dueDate: "2026-07-12",
    },
    "778834567": {
      name: "Citra Dewi",
      address: "Jl. Sudirman No. 88, Jakarta",
      period: "Juni 2026",
      base: 112000,
      fine: 0,
      dueDate: "2026-07-20",
    },
  },

  /* ------------------------------------------------------------------ */
  /* 3. TAGIHAN INTERNET                                                 */
  /* ------------------------------------------------------------------ */
  internet: {
    "991122334": {
      name: "Ayu Lestari",
      address: "Jl. Merdeka No. 12, Depok",
      period: "Juni 2026",
      base: 350000,
      fine: 0,
      dueDate: "2026-07-17",
      provider: "IndiHome",
    },
    "991233445": {
      name: "Budi Santoso",
      address: "Jl. Kenanga No. 5, Bogor",
      period: "Juni 2026",
      base: 299000,
      fine: 10000,
      dueDate: "2026-07-11",
      provider: "MyRepublic",
    },
    "991344556": {
      name: "Dedi Kurniawan",
      address: "Jl. Anggrek No. 3, Tangerang",
      period: "Juni 2026",
      base: 275000,
      fine: 0,
      dueDate: "2026-07-19",
      provider: "Biznet",
    },
  },

  /* ------------------------------------------------------------------ */
  /* 4. TAGIHAN SEMINAR / EVENT (alfanumerik)                            */
  /* ------------------------------------------------------------------ */
  seminar: {
    "SEM2026TIF01": {
      name: "Ayu Lestari",
      address: "Seminar Nasional Teknologi Informasi 2026",
      period: "20 Juli 2026",
      base: 150000,
      fine: 0,
      dueDate: "2026-07-19",
    },
    "SEM2026UI02": {
      name: "Budi Santoso",
      address: "Workshop UI/UX Design Intensive",
      period: "25 Juli 2026",
      base: 225000,
      fine: 0,
      dueDate: "2026-07-24",
    },
  },

  /* ------------------------------------------------------------------ */
  /* 5. SPP / BIAYA KULIAH — per NIM                                     */
  /* ------------------------------------------------------------------ */
  spp: {
    "202310001": {
      studentName: "Ayu Lestari",
      program: "S1 Teknik Informatika",
      semester: "Ganjil 2025/2026",
      items: [
        { id: 1, kode: "986248962486", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2500000, status: "unpaid" },
        { id: 2, kode: "986248962487", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2500000, status: "unpaid" },
        { id: 3, kode: "986248962488", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2500000, status: "paid" },
        { id: 4, kode: "986248962489", desc: "Uang Praktikum Semester Ganjil", amount: 750000, status: "unpaid" },
        { id: 5, kode: "986248962490", desc: "Biaya UTS", amount: 300000, status: "paid" },
        { id: 6, kode: "986248962491", desc: "Biaya UAS", amount: 300000, status: "unpaid" },
        { id: 7, kode: "986248962492", desc: "Dana Kemahasiswaan", amount: 150000, status: "unpaid" },
      ],
    },
    "202310002": {
      studentName: "Budi Santoso",
      program: "S1 Sistem Informasi",
      semester: "Ganjil 2025/2026",
      items: [
        { id: 1, kode: "123456789011", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2200000, status: "paid" },
        { id: 2, kode: "123456789012", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2200000, status: "unpaid" },
        { id: 3, kode: "123456789013", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2200000, status: "unpaid" },
        { id: 4, kode: "123456789014", desc: "Uang Praktikum Semester Ganjil", amount: 600000, status: "unpaid" },
        { id: 5, kode: "123456789015", desc: "Biaya UTS", amount: 275000, status: "unpaid" },
        { id: 6, kode: "123456789016", desc: "Biaya UAS", amount: 275000, status: "unpaid" },
      ],
    },
    "202310003": {
      studentName: "Citra Dewi",
      program: "S1 Teknik Komputer",
      semester: "Ganjil 2025/2026",
      items: [
        { id: 1, kode: "555666777011", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2750000, status: "paid" },
        { id: 2, kode: "555666777012", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2750000, status: "paid" },
        { id: 3, kode: "555666777013", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2750000, status: "unpaid" },
        { id: 4, kode: "555666777014", desc: "Uang Praktikum Semester Ganjil", amount: 800000, status: "unpaid" },
        { id: 5, kode: "555666777015", desc: "Biaya UTS", amount: 320000, status: "unpaid" },
        { id: 6, kode: "555666777016", desc: "Biaya UAS", amount: 320000, status: "unpaid" },
        { id: 7, kode: "555666777017", desc: "Dana Kemahasiswaan", amount: 150000, status: "unpaid" },
        { id: 8, kode: "555666777018", desc: "Biaya Wisuda (Cicilan)", amount: 500000, status: "unpaid" },
      ],
    },
  },
};

/* ------------------------------------------------------------------ */
/* 6. PROVIDER PULSA — mapping prefix nomor HP                          */
/* ------------------------------------------------------------------ */
const providerData = [
  { id: "telkomsel", name: "Telkomsel", color: "#DD1F26", prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0852", "0853"] },
  { id: "indosat", name: "Indosat Ooredoo", color: "#FDD017", prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"] },
  { id: "xl", name: "XL Axiata", color: "#1C3F94", prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"] },
  { id: "tri", name: "Tri (3)", color: "#8E1BB3", prefixes: ["0895", "0896", "0897", "0898", "0899"] },
  { id: "smartfren", name: "Smartfren", color: "#C4161C", prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"] },
  { id: "axis", name: "Axis", color: "#7A2E8C", prefixes: ["0831", "0832", "0833", "0838"] },
];

const pulsaNominals = [10000, 25000, 50000, 100000, 200000];

const dataPaketPopuler = [
  { id: "d1", name: "Paket Harian 1GB", price: 5000, desc: "Kuota 1GB / 1 hari" },
  { id: "d2", name: "Paket Mingguan 5GB", price: 25000, desc: "Kuota 5GB / 7 hari" },
  { id: "d3", name: "Paket Bulanan 15GB", price: 65000, desc: "Kuota 15GB / 30 hari" },
  { id: "d4", name: "Paket Bulanan Unlimited Chat", price: 35000, desc: "Chat unlimited + 3GB / 30 hari" },
];

/* ------------------------------------------------------------------ */
/* 7. BANK UNTUK VIRTUAL ACCOUNT                                       */
/* ------------------------------------------------------------------ */
const vaBanks = [
  { id: "bca", name: "BCA Virtual Account", prefix: "39021" },
  { id: "bni", name: "BNI Virtual Account", prefix: "98801" },
  { id: "mandiri", name: "Mandiri Virtual Account", prefix: "88908" },
  { id: "bri", name: "BRI Virtual Account", prefix: "26215" },
];

/* ------------------------------------------------------------------ */
/* 8. LOKASI TELLER / KASIR (untuk metode bayar di kasir)               */
/* ------------------------------------------------------------------ */
const tellerLocations = [
  { name: "Kantor Pos Indonesia - Cabang Margonda", address: "Jl. Margonda Raya No. 100, Depok" },
  { name: "Alfamart Griya Depok Asri", address: "Jl. Raya Sawangan No. 45, Depok" },
  { name: "Indomaret Point Kelapa Dua", address: "Jl. Akses UI No. 2, Kelapa Dua, Depok" },
];

/* ------------------------------------------------------------------ */
/* 9. KATEGORI TAGIHAN UMUM (untuk render UI dinamis)                   */
/* ------------------------------------------------------------------ */
const billCategories = [
  { id: "pln", label: "Listrik (PLN)", icon: "bolt", placeholder: "Contoh: 123456789012", pattern: /^\d{8,12}$/, hint: "8–12 digit angka" },
  { id: "pdam", label: "PDAM / Air", icon: "water_drop", placeholder: "Contoh: 778812345", pattern: /^\d{8,12}$/, hint: "8–12 digit angka" },
  { id: "internet", label: "Internet & TV Kabel", icon: "wifi", placeholder: "Contoh: 991122334", pattern: /^\d{8,12}$/, hint: "8–12 digit angka" },
  { id: "seminar", label: "Seminar / Event", icon: "event_seat", placeholder: "Contoh: SEM2026TIF01", pattern: /^[A-Za-z0-9]{8,12}$/, hint: "8–12 karakter alfanumerik" },
];
