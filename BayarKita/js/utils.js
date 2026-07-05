/**
 * utils.js
 * -----------------------------------------------------------------------
 * Fungsi-fungsi bantu murni (formatting, validasi, notifikasi, dsb.)
 * yang dipakai di seluruh aplikasi.
 * Updated: Material Symbols Outlined icons
 * -----------------------------------------------------------------------
 */

const Utils = {
  /* ---------------- Formatting ---------------- */
  formatCurrency(num) {
    return "Rp" + Number(num).toLocaleString("id-ID");
  },

  formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
  },

  formatDateTime(date) {
    return new Date(date).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  },

  /* ---------------- ID Generators ---------------- */
  generateTrxId() {
    const now = Date.now().toString().slice(-8);
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `BK${now}${rand}`;
  },

  generateVA(bankPrefix) {
    const rand = Math.floor(100000000 + Math.random() * 900000000);
    return `${bankPrefix}${rand}`;
  },

  /* ---------------- Validators ---------------- */
  isValidPhone(phone) {
    return /^08\d{8,11}$/.test(phone);
  },

  isValidNim(nim) {
    return /^\d{9,12}$/.test(nim);
  },

  detectProvider(phone) {
    const prefix = phone.slice(0, 4);
    return providerData.find((p) => p.prefixes.includes(prefix)) || null;
  },

  /* ---------------- Toast Notification (Material Symbols) ---------------- */
  toast(message, type = "info", duration = 3200) {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const icons = {
      success: "check_circle",
      error: "error",
      info: "info",
      warning: "warning",
    };

    const el = document.createElement("div");
    el.className = `toast toast--${type}`;
    el.setAttribute("role", "status");
    el.innerHTML = `
      <span class="material-symbols-outlined" aria-hidden="true">${icons[type] || icons.info}</span>
      <span>${message}</span>
      <button class="toast__close" aria-label="Tutup notifikasi">&times;</button>
    `;
    container.appendChild(el);

    const remove = () => {
      el.classList.add("toast--out");
      setTimeout(() => el.remove(), 250);
    };

    el.querySelector(".toast__close").addEventListener("click", remove);
    setTimeout(remove, duration);
  },

  /* ---------------- Loading Overlay ---------------- */
  showLoading(text = "Memproses...") {
    const overlay = document.getElementById("loadingOverlay");
    if (!overlay) return;
    overlay.querySelector(".loading-box__text").textContent = text;
    overlay.classList.add("is-active");
  },

  hideLoading() {
    const overlay = document.getElementById("loadingOverlay");
    if (!overlay) return;
    overlay.classList.remove("is-active");
  },

  /**
   * Simulasi delay proses API (800–1500ms sesuai panduan tugas).
   */
  simulateProcess(ms = 1200) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  },

  /* ---------------- Modal helpers ---------------- */
  openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("is-active");
    document.body.classList.add("no-scroll");
    const focusable = modal.querySelector("button, input, [tabindex]");
    if (focusable) focusable.focus();
  },

  closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("is-active");
    document.body.classList.remove("no-scroll");
  },

  /* ---------------- Misc ---------------- */
  escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  },

  qs(sel, parent = document) {
    return parent.querySelector(sel);
  },

  qsa(sel, parent = document) {
    return Array.from(parent.querySelectorAll(sel));
  },

  /* ---------------- Material Icon helper ---------------- */
  icon(name, filled = false) {
    const fill = filled ? "font-variation-settings: 'FILL' 1;" : "";
    return `<span class="material-symbols-outlined" aria-hidden="true" style="${fill}">${name}</span>`;
  },
};
