/**
 * storage.js
 * -----------------------------------------------------------------------
 * Lapisan pengelolaan state client-side menggunakan localStorage.
 * Semua fungsi di file ini adalah satu-satunya titik akses ke localStorage
 * supaya app.js tidak perlu tahu detail key/format penyimpanan (separation
 * of concerns).
 * -----------------------------------------------------------------------
 */

const STORAGE_KEYS = {
  BALANCE: "bayarkita_balance",
  TRANSACTIONS: "bayarkita_transactions",
  THEME: "bayarkita_theme",
  SPP_PAID: "bayarkita_spp_paid", // set kode cicilan SPP yang sudah dibayar di sesi ini
};

const Storage = {
  /* ---------------------- Helpers ---------------------- */
  _getUserKey(baseKey) {
    if (typeof Auth !== "undefined") {
      const user = Auth.getCurrentUser();
      if (user) return `${baseKey}_${user.id}`;
    }
    return baseKey; // fallback
  },

  /* ---------------------- Saldo ---------------------- */
  getBalance() {
    const key = this._getUserKey(STORAGE_KEYS.BALANCE);
    const raw = localStorage.getItem(key);
    if (raw === null) {
      localStorage.setItem(key, String(INITIAL_BALANCE));
      return INITIAL_BALANCE;
    }
    return Number(raw);
  },

  setBalance(value) {
    const key = this._getUserKey(STORAGE_KEYS.BALANCE);
    localStorage.setItem(key, String(value));
  },

  deductBalance(amount) {
    const current = this.getBalance();
    const next = current - amount;
    this.setBalance(next);
    return next;
  },

  addBalance(amount) {
    const current = this.getBalance();
    const next = current + amount;
    this.setBalance(next);
    return next;
  },

  /* ------------------- Transaksi ---------------------- */
  getTransactions() {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    try {
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Gagal membaca riwayat transaksi:", e);
      return [];
    }
  },

  /**
   * Get transactions filtered by current user (if logged in).
   * Admin & staff see all, user sees only their own.
   */
  getMyTransactions() {
    const all = this.getTransactions();
    if (typeof Auth === "undefined") return all;
    const user = Auth.getCurrentUser();
    if (!user) return all;
    if (user.role === "admin" || user.role === "staff") return all;
    return all.filter((tx) => tx.userId === user.id);
  },

  addTransaction(tx) {
    // Attach current user ID if available
    if (typeof Auth !== "undefined") {
      const user = Auth.getCurrentUser();
      if (user) {
        tx.userId = user.id;
        tx.userName = user.name;
      }
    }
    const list = this.getTransactions();
    list.unshift(tx); // transaksi terbaru di atas
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(list));
    return list;
  },

  clearTransactions() {
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
  },

  /* ------------------- SPP yang sudah dibayar (per sesi lokal) ------- */
  getPaidSppCodes() {
    const key = this._getUserKey(STORAGE_KEYS.SPP_PAID);
    const raw = localStorage.getItem(key);
    try {
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  },

  markSppPaid(codes) {
    const key = this._getUserKey(STORAGE_KEYS.SPP_PAID);
    const current = this.getPaidSppCodes();
    const merged = Array.from(new Set([...current, ...codes]));
    localStorage.setItem(key, JSON.stringify(merged));
  },

  /* ------------------------ Tema ----------------------- */
  getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || "dark";
  },

  setTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  },

  /* --------------------- Reset total -------------------- */
  resetAll() {
    localStorage.removeItem(STORAGE_KEYS.BALANCE);
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.SPP_PAID);
  },
};
