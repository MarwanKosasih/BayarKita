/**
 * app.js
 * -----------------------------------------------------------------------
 * Logic utama aplikasi BayarKita (SPA style, vanilla JS).
 * Updated: Auth guard, role-based UI, Material Symbols, admin/staff panels
 * -----------------------------------------------------------------------
 */

/* ======================================================================
   1. STATE GLOBAL
   ====================================================================== */
const AppState = {
  activeSection: "dashboard",
  bill: {
    category: null,
    customerId: null,
    detail: null,
    method: null,
    vaBank: null,
  },
  spp: {
    nim: null,
    data: null,
    selectedIds: new Set(),
  },
  pulsa: {
    phone: "",
    provider: null,
    nominal: null,
    isPaket: false,
    paket: null,
    method: null,
    vaBank: null,
  },
  qrisCountdownTimer: null,
  lastTransaction: null,
  historyFilter: "all",
  searchQuery: "",
  isBalanceVisible: true,
};

/* ======================================================================
   2. INIT & NAVIGATION
   ====================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  // Auth guard — redirect to login if not logged in
  if (!Auth.isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }

  initTheme();
  initUserUI();
  renderBalance();
  bindNavigation();
  bindGlobalModalClose();
  renderDashboard();
  renderBillCategoryTabs();
  renderProviderGrid();
  renderHistory();
  bindBillForm();
  bindSppForm();
  bindPulsaForm();
  bindPaymentMethodModal();
  bindHistoryControls();
  bindThemeToggle();
  bindReceiptActions();
  bindLogout();
  bindMobileMenu();
  initRoleBasedUI();
  bindTopUp();
  bindBalanceToggle();
  bindNotifications();
  bindProfile();
  bindSearch();
});

/* ======================================================================
   2.1. USER UI INIT (sidebar, topbar)
   ====================================================================== */
function initUserUI() {
  const user = Auth.getCurrentUser();
  if (!user) return;

  const initials = user.name
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase())
    .slice(0, 2)
    .join("");

  // Topbar Profile
  const topbarAvatar = document.getElementById("topbarAvatar");
  const topbarName = document.getElementById("topbarUserName");
  const topbarRole = document.getElementById("topbarUserRole");
  
  if (topbarAvatar) {
    if (user.avatar) {
      topbarAvatar.innerHTML = `<img src="${user.avatar}" alt="${user.name}">`;
    } else {
      topbarAvatar.textContent = initials;
    }
  }
  if (topbarName) topbarName.textContent = user.name;
  if (topbarRole) topbarRole.textContent = user.role === "admin" ? "ADMINISTRATOR" : user.role === "staff" ? "STAFF MEMBER" : "PLATINUM MEMBER";

  // Dashboard Balance Card
  const dashTitleName = document.getElementById("dashTitleName");
  const cardHolderName = document.getElementById("cardHolderName");
  
  // Just use first name for dashboard title
  const firstName = user.name.split(" ")[0];
  if (dashTitleName) dashTitleName.textContent = firstName;
  if (cardHolderName) cardHolderName.textContent = user.name.toUpperCase();
}

function initRoleBasedUI() {
  const user = Auth.getCurrentUser();
  if (!user) return;

  // Admin-only elements
  if (user.role === "admin") {
    Utils.qsa(".admin-only").forEach((el) => el.classList.remove("is-hidden"));
    Utils.qsa(".staff-only").forEach((el) => el.classList.remove("is-hidden"));
  }

  // Staff-only elements
  if (user.role === "staff") {
    Utils.qsa(".staff-only").forEach((el) => el.classList.remove("is-hidden"));
  }
}

/* ======================================================================
   2.2. NAVIGATION
   ====================================================================== */
function bindNavigation() {
  Utils.qsa("[data-nav-target]").forEach((btn) => {
    btn.addEventListener("click", () => switchSection(btn.dataset.navTarget));
  });
}

function switchSection(sectionId) {
  AppState.activeSection = sectionId;

  Utils.qsa(".view-section").forEach((sec) => {
    sec.classList.toggle("is-active", sec.id === `section-${sectionId}`);
  });

  // Update nav active states (sidebar + bottom)
  Utils.qsa("[data-nav-target]").forEach((btn) => {
    const active = btn.dataset.navTarget === sectionId;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-current", active ? "page" : "false");
  });

  // Update topbar title
  const titles = {
    dashboard: "Beranda",
    tagihan: "Bayar Tagihan",
    spp: "Biaya Kuliah",
    pulsa: "Pulsa & Data",
    riwayat: "Riwayat Transaksi",
    adminUsers: "Kelola Pengguna",
    staffTx: "Semua Transaksi",
  };
  document.getElementById("pageTitle").textContent = titles[sectionId] || "BayarKita";

  // Close mobile sidebar
  document.body.classList.remove("sidebar-open");
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Section-specific renders
  if (sectionId === "riwayat") renderHistory();
  if (sectionId === "dashboard") renderDashboard();
  if (sectionId === "adminUsers") renderAdminUsers();
  if (sectionId === "staffTx") renderStaffTransactions();
}

function bindGlobalModalClose() {
  Utils.qsa("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => Utils.closeModal(btn.dataset.closeModal));
  });
  Utils.qsa(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("is-active");
      document.body.classList.remove("no-scroll");
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      Utils.qsa(".modal-overlay.is-active").forEach((m) => m.classList.remove("is-active"));
      document.body.classList.remove("no-scroll");
    }
  });
}

function bindMobileMenu() {
  const btn = document.getElementById("mobileMenuBtn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    document.body.classList.toggle("sidebar-open");
  });
}

function bindLogout() {
  const btn = document.getElementById("logoutBtn");
  if (btn) {
    btn.addEventListener("click", () => Auth.logout());
  }
}

/* ======================================================================
   3. DASHBOARD
   ====================================================================== */
function renderBalance() {
  const bal = Storage.getBalance();
  const displayVal = AppState.isBalanceVisible ? Utils.formatCurrency(bal) : "Rp •••••••";
  Utils.qsa(".js-balance").forEach((el) => (el.textContent = displayVal));

  const toggleBtn = document.getElementById("toggleBalanceBtn");
  if (toggleBtn) {
    toggleBtn.textContent = AppState.isBalanceVisible ? "visibility" : "visibility_off";
  }
}

function bindBalanceToggle() {
  const btn = document.getElementById("toggleBalanceBtn");
  if (btn) {
    btn.addEventListener("click", () => {
      AppState.isBalanceVisible = !AppState.isBalanceVisible;
      renderBalance();
    });
  }
}

function bindNotifications() {
  const notifBtn = document.getElementById("notifBtn");
  if (notifBtn) {
    notifBtn.addEventListener("click", () => {
      Utils.openModal("notifModal");
    });
  }
}

function bindSearch() {
  const searchInput = document.getElementById("topbarSearchInput");
  if (!searchInput) return;

  searchInput.addEventListener("input", (e) => {
    AppState.searchQuery = e.target.value;
    
    // Auto switch to history tab if they start typing and not there yet
    if (AppState.searchQuery.length > 0 && AppState.activeSection !== "riwayat") {
      switchSection("riwayat");
      // Update nav highlights
      Utils.qsa(".sidebar__link").forEach(btn => {
        btn.classList.toggle("is-active", btn.dataset.navTarget === "riwayat");
      });
    }

    if (AppState.activeSection === "riwayat") {
      renderHistory();
    }
  });
}

function bindProfile() {
  const topbarProfile = document.getElementById("topbarUserProfile");
  const profileForm = document.getElementById("profileForm");
  const profileInputPhoto = document.getElementById("profileInputPhoto");
  const profilePreviewImg = document.getElementById("profilePreviewImg");
  const profilePreviewInitials = document.getElementById("profilePreviewInitials");
  let currentAvatarBase64 = null;

  if (topbarProfile) {
    topbarProfile.addEventListener("click", () => {
      const user = Auth.getCurrentUser();
      if (!user) return;
      
      document.getElementById("profileInputName").value = user.name || "";
      document.getElementById("profileInputNim").value = user.nim || "";
      document.getElementById("profileInputJurusan").value = user.jurusan || "";
      document.getElementById("profileInputBio").value = user.bio || "";
      
      currentAvatarBase64 = user.avatar || null;
      if (currentAvatarBase64) {
        profilePreviewImg.src = currentAvatarBase64;
        profilePreviewImg.style.display = "block";
        profilePreviewInitials.style.display = "none";
      } else {
        profilePreviewImg.style.display = "none";
        profilePreviewInitials.style.display = "block";
        profilePreviewInitials.textContent = user.name.split(" ").map(w => w[0]).join("").substring(0,2).toUpperCase();
      }

      Utils.openModal("profileModal");
    });
  }

  if (profileInputPhoto) {
    profileInputPhoto.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // Resize image to max 400x400 to save space
          const canvas = document.createElement("canvas");
          const MAX_SIZE = 400;
          let width = img.width;
          let height = img.height;

          if (width > height && width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          } else if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG 80%
          currentAvatarBase64 = canvas.toDataURL("image/jpeg", 0.8);
          
          profilePreviewImg.src = currentAvatarBase64;
          profilePreviewImg.style.display = "block";
          profilePreviewInitials.style.display = "none";
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const data = {
        name: document.getElementById("profileInputName").value,
        nim: document.getElementById("profileInputNim").value,
        jurusan: document.getElementById("profileInputJurusan").value,
        bio: document.getElementById("profileInputBio").value,
      };
      
      if (currentAvatarBase64) {
        data.avatar = currentAvatarBase64;
      }

      const res = Auth.updateProfile(data);
      if (res.ok) {
        Utils.closeModal("profileModal");
        Utils.toast(res.message, "success");
        initUserUI();
      } else {
        Utils.toast(res.message, "error");
      }
    });
  }
}

function renderDashboard() {
  renderBalance();
  const txs = Storage.getMyTransactions().slice(0, 4);
  const wrap = document.getElementById("dashboardRecentTx");
  if (!wrap) return;

  if (txs.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state">
        <span class="material-symbols-outlined" aria-hidden="true">receipt_long</span>
        <p>Belum ada transaksi. Yuk bayar tagihan pertamamu!</p>
      </div>`;
    return;
  }

  wrap.innerHTML = txs
    .map(
      (tx) => `
      <div class="tx-row">
        <div class="tx-row__icon"><span class="material-symbols-outlined">${categoryIcon(tx.category)}</span></div>
        <div class="tx-row__info">
          <strong>${Utils.escapeHtml(tx.title)}</strong>
          <span>${Utils.formatDateTime(tx.date)}</span>
        </div>
        <div class="tx-row__amount mono">${Utils.formatCurrency(tx.amount)}</div>
      </div>`
    )
    .join("");
}

function categoryIcon(category) {
  return ICONS[category] || "receipt_long";
}

function bindTopUp() {
  const topupBtn = document.querySelector(".btn-topup");
  const topupForm = document.getElementById("topupForm");
  const topupAmount = document.getElementById("topupAmount");
  const topupError = document.getElementById("topupError");

  if (topupBtn) {
    topupBtn.addEventListener("click", () => {
      Utils.openModal("topupModal");
      topupError.textContent = "";
      topupForm.reset();
    });
  }

  if (topupForm) {
    // Format input with dots as thousand separators and Rp prefix
    topupAmount.addEventListener("input", (e) => {
      // Remove all non-numeric characters
      let val = e.target.value.replace(/\D/g, "");
      if (val !== "") {
        // Format with Rp prefix
        e.target.value = Utils.formatCurrency(Number(val));
      } else {
        e.target.value = "";
      }
    });

    // Quick nominal buttons
    Utils.qsa("[data-topup-nominal]").forEach(btn => {
      btn.addEventListener("click", () => {
        const nominal = btn.dataset.topupNominal;
        topupAmount.value = Utils.formatCurrency(Number(nominal));
      });
    });

    topupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawValue = topupAmount.value.replace(/\D/g, "");
      const amount = Number(rawValue);

      if (amount < 10000) {
        topupError.textContent = "Minimal Top Up adalah Rp 10.000";
        return;
      }

      topupError.textContent = "";
      Utils.closeModal("topupModal");

      // Arahkan ke modal pemilihan metode seperti pembayaran lainnya
      openPaymentFlow({
        category: "topup",
        title: "Top Up Saldo",
        amount: amount,
        isTopUp: true,            // flag untuk addBalance bukan deductBalance
        onSuccess: () => {
          // tidak perlu aksi tambahan
        },
      });
    });
  }
}

/* ======================================================================
   4. ALUR BAYAR TAGIHAN UMUM
   ====================================================================== */
function renderBillCategoryTabs() {
  const wrap = document.getElementById("billCategoryTabs");
  if (!wrap) return;
  wrap.innerHTML = billCategories
    .map(
      (cat, i) => `
      <button type="button" class="chip ${i === 0 ? "is-active" : ""}" data-bill-cat="${cat.id}">
        <span class="material-symbols-outlined">${cat.icon}</span> ${cat.label}
      </button>`
    )
    .join("");

  Utils.qsa("[data-bill-cat]", wrap).forEach((btn) => {
    btn.addEventListener("click", () => selectBillCategory(btn.dataset.billCat));
  });

  selectBillCategory(billCategories[0].id);
}

function selectBillCategory(catId) {
  AppState.bill.category = catId;
  AppState.bill.detail = null;
  Utils.qsa("[data-bill-cat]").forEach((b) => b.classList.toggle("is-active", b.dataset.billCat === catId));

  const cat = billCategories.find((c) => c.id === catId);
  const input = document.getElementById("billCustomerId");
  input.value = "";
  input.placeholder = cat.placeholder;
  document.getElementById("billHint").textContent = `Format: ${cat.hint}`;
  document.getElementById("billResultCard").classList.add("is-hidden");
  document.getElementById("billError").textContent = "";
}

function bindBillForm() {
  const form = document.getElementById("billCheckForm");
  if (!form) return;

  const input = document.getElementById("billCustomerId");
  input.addEventListener("input", () => {
    document.getElementById("billError").textContent = "";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const catId = AppState.bill.category;
    const cat = billCategories.find((c) => c.id === catId);
    const val = input.value.trim();
    const errorEl = document.getElementById("billError");

    if (!cat.pattern.test(val)) {
      errorEl.textContent = `Nomor tidak valid. Format: ${cat.hint}.`;
      input.focus();
      return;
    }

    Utils.showLoading("Mengecek tagihan...");
    await Utils.simulateProcess(1000);
    Utils.hideLoading();

    const record = billData[catId][val];
    if (!record) {
      errorEl.textContent = "Nomor pelanggan tidak ditemukan. Periksa kembali nomor Anda.";
      document.getElementById("billResultCard").classList.add("is-hidden");
      Utils.toast("Data tagihan tidak ditemukan", "error");
      return;
    }

    AppState.bill.customerId = val;
    AppState.bill.detail = record;
    renderBillResult(catId, record);
  });
}

function renderBillResult(catId, record) {
  const cat = billCategories.find((c) => c.id === catId);
  const total = record.base + (record.fine || 0);
  const card = document.getElementById("billResultCard");

  card.classList.remove("is-hidden");
  card.innerHTML = `
    <div class="receipt-card">
      <div class="receipt-card__head">
        <div class="receipt-card__head-icon"><span class="material-symbols-outlined">${cat.icon}</span></div>
        <div>
          <h3>${cat.label}</h3>
          <span>${Utils.escapeHtml(record.provider || record.name)}</span>
        </div>
      </div>
      <dl class="receipt-card__list">
        <div><dt>Nama Pelanggan</dt><dd>${Utils.escapeHtml(record.name)}</dd></div>
        <div><dt>Alamat / Keterangan</dt><dd>${Utils.escapeHtml(record.address)}</dd></div>
        <div><dt>Periode</dt><dd>${Utils.escapeHtml(record.period)}</dd></div>
        <div><dt>Tagihan Pokok</dt><dd>${Utils.formatCurrency(record.base)}</dd></div>
        ${record.fine ? `<div><dt>Denda</dt><dd class="text-danger">${Utils.formatCurrency(record.fine)}</dd></div>` : ""}
        <div><dt>Jatuh Tempo</dt><dd>${Utils.formatDate(record.dueDate)}</dd></div>
      </dl>
      <div class="receipt-card__total">
        <span>Total Tagihan</span>
        <strong class="mono">${Utils.formatCurrency(total)}</strong>
      </div>
      <button type="button" class="btn btn--primary btn--block" id="billPayBtn">
        <span class="material-symbols-outlined">account_balance_wallet</span> Bayar Sekarang
      </button>
    </div>
  `;

  document.getElementById("billPayBtn").addEventListener("click", () => {
    openPaymentFlow({
      category: catId,
      title: `${cat.label} — ${record.name}`,
      amount: total,
      onSuccess: () => {
        card.classList.add("is-hidden");
        document.getElementById("billCheckForm").reset();
      },
    });
  });
}

/* ======================================================================
   5. ALUR BIAYA KULIAH / SPP
   ====================================================================== */
function bindSppForm() {
  const form = document.getElementById("sppCheckForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nimInput = document.getElementById("sppNim");
    const nim = nimInput.value.trim();
    const errorEl = document.getElementById("sppError");

    if (!Utils.isValidNim(nim)) {
      errorEl.textContent = "NIM tidak valid. Masukkan 9–12 digit angka.";
      nimInput.focus();
      return;
    }

    Utils.showLoading("Mengambil data tagihan semester...");
    await Utils.simulateProcess(1100);
    Utils.hideLoading();

    const record = billData.spp[nim];
    if (!record) {
      errorEl.textContent = "NIM tidak terdaftar. Periksa kembali NIM Anda.";
      document.getElementById("sppResultWrap").classList.add("is-hidden");
      Utils.toast("NIM tidak ditemukan", "error");
      return;
    }

    errorEl.textContent = "";
    AppState.spp.nim = nim;
    AppState.spp.data = record;
    AppState.spp.selectedIds = new Set();
    renderSppList();
  });

  // Cek berdasarkan kode tagihan langsung
  const kodeForm = document.getElementById("sppKodeForm");
  kodeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const kodeInput = document.getElementById("sppKode");
    const kode = kodeInput.value.trim();
    const errorEl = document.getElementById("sppKodeError");

    Utils.showLoading("Mencari kode tagihan...");
    await Utils.simulateProcess(900);
    Utils.hideLoading();

    let found = null;
    let nimFound = null;
    for (const [nim, rec] of Object.entries(billData.spp)) {
      const item = rec.items.find((it) => it.kode === kode);
      if (item) {
        found = item;
        nimFound = nim;
        break;
      }
    }

    if (!found) {
      errorEl.textContent = "Kode tagihan tidak ditemukan.";
      document.getElementById("sppKodeResult").classList.add("is-hidden");
      return;
    }

    errorEl.textContent = "";
    const rec = billData.spp[nimFound];
    const box = document.getElementById("sppKodeResult");
    box.classList.remove("is-hidden");
    box.innerHTML = `
      <div class="kode-result">
        <span class="mono">${found.kode}</span>
        <p>${Utils.escapeHtml(found.desc)}</p>
        <div class="kode-result__row">
          <strong>${Utils.formatCurrency(found.amount)}</strong>
          <span class="status-badge status-badge--${found.status}">${found.status === "paid" ? "Lunas" : "Belum Lunas"}</span>
        </div>
        ${
          found.status === "unpaid"
            ? `<button class="btn btn--primary btn--sm" id="sppKodePayBtn"><span class="material-symbols-outlined">payments</span> Bayar Tagihan Ini</button>`
            : ""
        }
      </div>`;

    if (found.status === "unpaid") {
      document.getElementById("sppKodePayBtn").addEventListener("click", () => {
        openPaymentFlow({
          category: "spp",
          title: `SPP — ${found.desc}`,
          amount: found.amount,
          onSuccess: () => {
            found.status = "paid";
            Storage.markSppPaid([found.kode]);
            box.classList.add("is-hidden");
            kodeForm.reset();
            if (AppState.spp.data === rec) renderSppList();
          },
        });
      });
    }
  });
}

function renderSppList() {
  const wrap = document.getElementById("sppResultWrap");
  const { data } = AppState.spp;
  const paidCodes = Storage.getPaidSppCodes();

  wrap.classList.remove("is-hidden");
  wrap.innerHTML = `
    <div class="spp-header">
      <div>
        <h3>${Utils.escapeHtml(data.studentName)}</h3>
        <span>${Utils.escapeHtml(data.program)} · ${Utils.escapeHtml(data.semester)}</span>
      </div>
    </div>
    <div class="table-wrap">
      <table class="data-table" aria-label="Daftar cicilan semester">
        <thead>
          <tr>
            <th scope="col"><span class="sr-only">Pilih</span></th>
            <th scope="col">No</th>
            <th scope="col">Deskripsi</th>
            <th scope="col">Jumlah</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody id="sppTableBody">
          ${data.items
            .map((item, idx) => {
              const isPaid = item.status === "paid" || paidCodes.includes(item.kode);
              return `
              <tr class="${isPaid ? "row-disabled" : ""}">
                <td>
                  <input type="checkbox" class="spp-checkbox" data-spp-id="${item.id}"
                    ${isPaid ? "disabled" : ""} aria-label="Pilih ${Utils.escapeHtml(item.desc)}" />
                </td>
                <td>${idx + 1}</td>
                <td>${Utils.escapeHtml(item.desc)}<br><span class="mono text-muted">${item.kode}</span></td>
                <td class="mono">${Utils.formatCurrency(item.amount)}</td>
                <td><span class="status-badge status-badge--${isPaid ? "paid" : "unpaid"}">${isPaid ? "Lunas" : "Belum Lunas"}</span></td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>
    <div class="spp-footer">
      <div>
        <span>Total dipilih</span>
        <strong class="mono" id="sppTotalSelected">Rp0</strong>
      </div>
      <button type="button" class="btn btn--primary" id="sppPayBtn" disabled>
        <span class="material-symbols-outlined">account_balance_wallet</span> Bayar Cicilan Terpilih
      </button>
    </div>
  `;

  Utils.qsa(".spp-checkbox", wrap).forEach((cb) => {
    cb.addEventListener("change", () => {
      const id = Number(cb.dataset.sppId);
      if (cb.checked) AppState.spp.selectedIds.add(id);
      else AppState.spp.selectedIds.delete(id);
      updateSppTotal();
    });
  });

  document.getElementById("sppPayBtn").addEventListener("click", () => {
    const items = data.items.filter((it) => AppState.spp.selectedIds.has(it.id));
    const total = items.reduce((s, it) => s + it.amount, 0);
    const desc = items.length === 1 ? items[0].desc : `${items.length} item cicilan`;

    openPaymentFlow({
      category: "spp",
      title: `SPP — ${desc}`,
      amount: total,
      onSuccess: () => {
        Storage.markSppPaid(items.map((it) => it.kode));
        items.forEach((it) => (it.status = "paid"));
        AppState.spp.selectedIds.clear();
        renderSppList();
      },
    });
  });

  updateSppTotal();
}

function updateSppTotal() {
  const { data, selectedIds } = AppState.spp;
  const total = data.items.filter((it) => selectedIds.has(it.id)).reduce((s, it) => s + it.amount, 0);
  document.getElementById("sppTotalSelected").textContent = Utils.formatCurrency(total);
  document.getElementById("sppPayBtn").disabled = total === 0;
}

/* ======================================================================
   6. ALUR ISI PULSA & PAKET DATA
   ====================================================================== */
function renderProviderGrid() {
  const wrap = document.getElementById("providerGrid");
  if (!wrap) return;
  wrap.innerHTML = providerData
    .map(
      (p) => `
      <button type="button" class="provider-card" data-provider="${p.id}" style="--brand:${p.color}">
        <span class="provider-card__logo">${p.name.charAt(0)}</span>
        <span>${p.name}</span>
      </button>`
    )
    .join("");

  Utils.qsa("[data-provider]", wrap).forEach((btn) => {
    btn.addEventListener("click", () => selectProvider(btn.dataset.provider, true));
  });
}

function selectProvider(providerId, manual = false) {
  AppState.pulsa.provider = providerData.find((p) => p.id === providerId) || null;
  Utils.qsa("[data-provider]").forEach((b) => b.classList.toggle("is-active", b.dataset.provider === providerId));
  if (manual) document.getElementById("pulsaAutoDetect").textContent = "";
}

function bindPulsaForm() {
  const phoneInput = document.getElementById("pulsaPhone");
  const nominalWrap = document.getElementById("nominalGrid");
  const paketWrap = document.getElementById("paketGrid");
  const tabPulsa = document.getElementById("tabPulsa");
  const tabPaket = document.getElementById("tabPaket");

  nominalWrap.innerHTML = pulsaNominals
    .map((n) => `<button type="button" class="chip chip--nominal" data-nominal="${n}">${Utils.formatCurrency(n)}</button>`)
    .join("");

  paketWrap.innerHTML = dataPaketPopuler
    .map(
      (p) => `
      <button type="button" class="paket-card" data-paket="${p.id}">
        <strong>${p.name}</strong>
        <span>${p.desc}</span>
        <span class="mono">${Utils.formatCurrency(p.price)}</span>
      </button>`
    )
    .join("");

  Utils.qsa("[data-nominal]", nominalWrap).forEach((btn) => {
    btn.addEventListener("click", () => {
      Utils.qsa("[data-nominal]", nominalWrap).forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      document.getElementById("pulsaCustom").value = "";
      AppState.pulsa.nominal = Number(btn.dataset.nominal);
      AppState.pulsa.isPaket = false;
    });
  });

  Utils.qsa("[data-paket]", paketWrap).forEach((btn) => {
    btn.addEventListener("click", () => {
      Utils.qsa("[data-paket]", paketWrap).forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const paket = dataPaketPopuler.find((p) => p.id === btn.dataset.paket);
      AppState.pulsa.paket = paket;
      AppState.pulsa.nominal = paket.price;
      AppState.pulsa.isPaket = true;
    });
  });

  const pulsaCustom = document.getElementById("pulsaCustom");
  pulsaCustom.addEventListener("input", (e) => {
    let rawStr = e.target.value.replace(/\D/g, "");
    if (rawStr) {
      e.target.value = Utils.formatCurrency(Number(rawStr));
    } else {
      e.target.value = "";
    }
    AppState.pulsa.nominal = rawStr ? Number(rawStr) : null;
    AppState.pulsa.isPaket = false;
    Utils.qsa("[data-nominal]", nominalWrap).forEach((b) => b.classList.remove("is-active"));
  });

  tabPulsa.addEventListener("click", () => {
    tabPulsa.classList.add("is-active");
    tabPaket.classList.remove("is-active");
    nominalWrap.classList.remove("is-hidden");
    paketWrap.classList.add("is-hidden");
    // Tampilkan kembali input custom nominal
    document.getElementById("pulsaCustomWrap").style.display = "";
    AppState.pulsa.isPaket = false;
  });
  tabPaket.addEventListener("click", () => {
    tabPaket.classList.add("is-active");
    tabPulsa.classList.remove("is-active");
    paketWrap.classList.remove("is-hidden");
    nominalWrap.classList.add("is-hidden");
    // Sembunyikan input custom nominal agar tidak membingungkan
    document.getElementById("pulsaCustomWrap").style.display = "none";
    AppState.pulsa.isPaket = true;
  });

  phoneInput.addEventListener("input", () => {
    const phone = phoneInput.value.trim();
    document.getElementById("pulsaError").textContent = "";
    if (phone.length >= 4) {
      const detected = Utils.detectProvider(phone);
      const hint = document.getElementById("pulsaAutoDetect");
      if (detected) {
        hint.textContent = `Terdeteksi: ${detected.name}`;
        selectProvider(detected.id);
      } else {
        hint.textContent = "";
      }
    }
  });

  document.getElementById("pulsaForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const phone = phoneInput.value.trim();
    const errorEl = document.getElementById("pulsaError");

    if (!Utils.isValidPhone(phone)) {
      errorEl.textContent = "Nomor HP tidak valid. Gunakan 10–13 digit dan diawali 08.";
      phoneInput.focus();
      return;
    }
    if (!AppState.pulsa.provider) {
      errorEl.textContent = "Pilih provider terlebih dahulu.";
      return;
    }
    if (!AppState.pulsa.nominal) {
      errorEl.textContent = AppState.pulsa.isPaket ? "Pilih paket data terlebih dahulu." : "Pilih atau isi nominal pulsa.";
      return;
    }

    errorEl.textContent = "";
    AppState.pulsa.phone = phone;
    renderPulsaPreview();
  });
}

function renderPulsaPreview() {
  const { phone, provider, nominal, isPaket, paket } = AppState.pulsa;
  const box = document.getElementById("pulsaPreview");
  box.classList.remove("is-hidden");
  box.innerHTML = `
    <div class="receipt-card">
      <div class="receipt-card__head">
        <div class="receipt-card__head-icon"><span class="material-symbols-outlined">smartphone</span></div>
        <div><h3>${isPaket ? "Paket Data" : "Isi Pulsa"}</h3><span>${provider.name}</span></div>
      </div>
      <dl class="receipt-card__list">
        <div><dt>Nomor Tujuan</dt><dd class="mono">${phone}</dd></div>
        <div><dt>Provider</dt><dd>${provider.name}</dd></div>
        ${isPaket ? `<div><dt>Paket</dt><dd>${paket.name} — ${paket.desc}</dd></div>` : ""}
      </dl>
      <div class="receipt-card__total">
        <span>Total Bayar</span>
        <strong class="mono">${Utils.formatCurrency(nominal)}</strong>
      </div>
      <button type="button" class="btn btn--primary btn--block" id="pulsaPayBtn">
        <span class="material-symbols-outlined">account_balance_wallet</span> Bayar Sekarang
      </button>
    </div>
  `;

  document.getElementById("pulsaPayBtn").addEventListener("click", () => {
    openPaymentFlow({
      category: "pulsa",
      title: `${isPaket ? "Paket Data" : "Pulsa"} ${provider.name} — ${phone}`,
      amount: nominal,
      onSuccess: () => {
        box.classList.add("is-hidden");
        document.getElementById("pulsaForm").reset();
        AppState.pulsa = { phone: "", provider: null, nominal: null, isPaket: false, paket: null, method: null, vaBank: null };
        Utils.qsa("[data-provider], [data-nominal], [data-paket]").forEach((b) => b.classList.remove("is-active"));
      },
    });
  });
}

/* ======================================================================
   7. METODE PEMBAYARAN (VA / QRIS / TELLER) + PROSES BAYAR
   ====================================================================== */
let pendingPayment = null;

function openPaymentFlow(payment) {
  pendingPayment = payment;

  // ✅ Reset method & bank setiap kali memulai alur pembayaran baru
  AppState.bill.method = null;
  AppState.bill.vaBank = null;

  // Reset tombol confirm agar tersembunyi sebelum user pilih metode
  const confirmBtn = document.getElementById("paymentConfirmBtn");
  if (confirmBtn) confirmBtn.classList.add("is-hidden");

  document.getElementById("paymentSummaryTitle").textContent = payment.title;
  document.getElementById("paymentSummaryAmount").textContent = Utils.formatCurrency(payment.amount);
  document.getElementById("paymentMethodBody").innerHTML = renderMethodChooser();
  bindMethodChooser();
  Utils.openModal("paymentModal");
}

function renderMethodChooser() {
  return `
    <div class="method-list">
      <button type="button" class="method-option" data-method="va">
        <span class="material-symbols-outlined">account_balance</span>
        <div><strong>Virtual Account</strong><span>Transfer via ATM/m-banking</span></div>
        <span class="material-symbols-outlined">chevron_right</span>
      </button>
      <button type="button" class="method-option" data-method="qris">
        <span class="material-symbols-outlined">qr_code_2</span>
        <div><strong>QRIS</strong><span>Scan & bayar dari e-wallet apa saja</span></div>
        <span class="material-symbols-outlined">chevron_right</span>
      </button>
      <button type="button" class="method-option" data-method="teller">
        <span class="material-symbols-outlined">store</span>
        <div><strong>Bayar di Teller / Kasir</strong><span>Alfamart, Indomaret, Kantor Pos</span></div>
        <span class="material-symbols-outlined">chevron_right</span>
      </button>
    </div>
  `;
}

function bindMethodChooser() {
  const container = document.getElementById("paymentMethodBody");
  Utils.qsa("[data-method]", container).forEach((btn) => {
    btn.addEventListener("click", () => renderMethodDetail(btn.dataset.method));
  });
}

function bindPaymentMethodModal() {
  document.getElementById("paymentConfirmBtn").addEventListener("click", handleConfirmPayment);

  // ✅ Reset state jika user menutup modal tanpa menyelesaikan pembayaran
  const paymentModal = document.getElementById("paymentModal");
  if (paymentModal) {
    paymentModal.addEventListener("click", (e) => {
      // Cek jika klik di backdrop (luar modal)
      if (e.target === paymentModal) {
        clearInterval(AppState.qrisCountdownTimer);
        AppState.bill.method = null;
        AppState.bill.vaBank = null;
        pendingPayment = null;
      }
    });
  }

  // Tombol close (✕) di header modal
  const closeBtn = paymentModal?.querySelector(".modal__close");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      clearInterval(AppState.qrisCountdownTimer);
      AppState.bill.method = null;
      AppState.bill.vaBank = null;
      pendingPayment = null;
    });
  }
}

function renderMethodDetail(method) {
  AppState.bill.method = method;
  const body = document.getElementById("paymentMethodBody");
  const confirmBtn = document.getElementById("paymentConfirmBtn");
  confirmBtn.classList.remove("is-hidden");

  if (method === "va") {
    body.innerHTML = `
      <div class="va-bank-list">
        ${vaBanks
          .map((b) => `<button type="button" class="chip" data-va-bank="${b.id}">${b.name.replace(" Virtual Account", "")}</button>`)
          .join("")}
      </div>
      <div id="vaDetailBox"></div>
    `;
    Utils.qsa("[data-va-bank]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Utils.qsa("[data-va-bank]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const bank = vaBanks.find((b) => b.id === btn.dataset.vaBank);
        AppState.bill.vaBank = bank;
        const va = Utils.generateVA(bank.prefix);
        document.getElementById("vaDetailBox").innerHTML = `
          <div class="va-detail">
            <span>Nomor Virtual Account (${bank.name})</span>
            <div class="va-detail__number">
              <strong class="mono">${va}</strong>
              <button type="button" class="btn-icon" id="copyVaBtn" aria-label="Salin nomor VA"><span class="material-symbols-outlined">content_copy</span></button>
            </div>
            <ol class="va-detail__steps">
              <li>Buka aplikasi m-banking / ATM ${bank.name.replace(" Virtual Account", "")}.</li>
              <li>Pilih menu Transfer &rarr; Virtual Account.</li>
              <li>Masukkan nomor VA di atas, lalu konfirmasi nominal.</li>
              <li>Selesaikan pembayaran, struk akan terbit otomatis di sini.</li>
            </ol>
          </div>`;
        document.getElementById("copyVaBtn").addEventListener("click", () => {
          navigator.clipboard?.writeText(va);
          Utils.toast("Nomor VA disalin", "success", 1800);
        });
      });
    });
  }

  if (method === "qris") {
    body.innerHTML = `
      <div class="qris-box">
        <div id="qrisCanvasWrap" class="qris-box__canvas"></div>
        <p>Scan kode QR ini menggunakan aplikasi e-wallet atau m-banking favoritmu.</p>
        <div class="qris-box__countdown">Berlaku selama <strong id="qrisCountdown">05:00</strong></div>
      </div>
    `;
    renderQrCode(pendingPayment.amount);
    startQrisCountdown();
  }

  if (method === "teller") {
    body.innerHTML = `
      <div class="teller-box">
        <div class="teller-box__code">
          <span>Kode Pembayaran</span>
          <strong class="mono">${Utils.generateTrxId()}</strong>
        </div>
        <p>Tunjukkan kode di atas ke kasir pada salah satu lokasi berikut:</p>
        <ul class="teller-list">
          ${tellerLocations
            .map((t) => `<li><span class="material-symbols-outlined">location_on</span><div><strong>${t.name}</strong><span>${t.address}</span></div></li>`)
            .join("")}
        </ul>
      </div>
    `;
  }
}

function renderQrCode(amount) {
  const wrap = document.getElementById("qrisCanvasWrap");
  wrap.innerHTML = "";
  if (typeof QRCode === "undefined") {
    wrap.innerHTML = `<div class="qris-fallback"><span class="material-symbols-outlined" style="font-size:80px">qr_code_2</span></div>`;
    return;
  }
  new QRCode(wrap, {
    text: `BAYARKITA|QRIS|${amount}|${Utils.generateTrxId()}`,
    width: 190,
    height: 190,
    colorDark: "#0d1513",
    colorLight: "#ffffff",
  });
}

function startQrisCountdown() {
  clearInterval(AppState.qrisCountdownTimer);
  let seconds = 5 * 60;
  const el = document.getElementById("qrisCountdown");
  AppState.qrisCountdownTimer = setInterval(() => {
    seconds--;
    if (!el) return clearInterval(AppState.qrisCountdownTimer);
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    el.textContent = `${m}:${s}`;
    if (seconds <= 0) {
      clearInterval(AppState.qrisCountdownTimer);
      Utils.toast("Kode QRIS kedaluwarsa, silakan ulangi", "warning");
      Utils.closeModal("paymentModal");
    }
  }, 1000);
}

async function handleConfirmPayment() {
  if (!AppState.bill.method) {
    Utils.toast("Pilih metode pembayaran terlebih dahulu", "warning");
    return;
  }
  if (AppState.bill.method === "va" && !AppState.bill.vaBank) {
    Utils.toast("Pilih bank untuk Virtual Account", "warning");
    return;
  }
  if (!pendingPayment) return;

  // Jika bukan top up, cek kecukupan saldo
  if (!pendingPayment.isTopUp) {
    const balance = Storage.getBalance();
    if (pendingPayment.amount > balance) {
      Utils.toast("Saldo tidak mencukupi untuk transaksi ini", "error");
      return;
    }
  }

  clearInterval(AppState.qrisCountdownTimer);
  Utils.closeModal("paymentModal");
  Utils.showLoading("Memproses pembayaran...");
  await Utils.simulateProcess(1400);
  Utils.hideLoading();

  const tx = {
    id: Utils.generateTrxId(),
    category: pendingPayment.category,
    title: pendingPayment.title,
    amount: pendingPayment.amount,
    method: AppState.bill.method,
    bank: AppState.bill.vaBank ? AppState.bill.vaBank.name : null,
    date: new Date().toISOString(),
    status: "success",
  };

  // Tambah atau kurangi saldo sesuai jenis transaksi
  if (pendingPayment.isTopUp) {
    Storage.addBalance(tx.amount);
  } else {
    Storage.deductBalance(tx.amount);
  }
  Storage.addTransaction(tx);
  AppState.lastTransaction = tx;
  renderBalance();

  if (typeof pendingPayment.onSuccess === "function") pendingPayment.onSuccess();
  pendingPayment = null;

  Utils.toast("Pembayaran berhasil!", "success");
  renderReceipt(tx);
  Utils.openModal("receiptModal");
  renderDashboard();
}

/* ======================================================================
   8. STRUK / BUKTI PEMBAYARAN (print & PDF)
   ====================================================================== */
function renderReceipt(tx) {
  const box = document.getElementById("receiptBody");
  box.innerHTML = `
    <div class="receipt-print" id="receiptPrintArea">
      <div class="receipt-print__brand">
        <span class="material-symbols-outlined" style="font-variation-settings:'FILL' 1;">account_balance_wallet</span> BayarKita
      </div>
      <p class="receipt-print__status"><span class="material-symbols-outlined">check_circle</span> Pembayaran Berhasil</p>
      <div class="receipt-print__divider"></div>
      <dl class="receipt-print__list">
        <div><dt>No. Transaksi</dt><dd class="mono">${tx.id}</dd></div>
        <div><dt>Tanggal</dt><dd>${Utils.formatDateTime(tx.date)}</dd></div>
        <div><dt>Layanan</dt><dd>${Utils.escapeHtml(tx.title)}</dd></div>
        <div><dt>Metode</dt><dd>${methodLabel(tx.method)}${tx.bank ? " · " + tx.bank : ""}</dd></div>
      </dl>
      <div class="receipt-print__divider"></div>
      <div class="receipt-print__total">
        <span>Total Dibayar</span>
        <strong class="mono">${Utils.formatCurrency(tx.amount)}</strong>
      </div>
      <div class="receipt-print__divider receipt-print__divider--dashed"></div>
      <p class="receipt-print__footer">Terima kasih telah bertransaksi di BayarKita. Simpan struk ini sebagai bukti pembayaran yang sah.</p>
    </div>
  `;
}

function methodLabel(method) {
  return { va: "Virtual Account", qris: "QRIS", teller: "Bayar di Teller" }[method] || method;
}

function bindReceiptActions() {
  document.getElementById("printReceiptBtn").addEventListener("click", () => window.print());

  document.getElementById("downloadPdfBtn").addEventListener("click", () => {
    if (typeof window.jspdf === "undefined") {
      Utils.toast("Gagal memuat modul PDF", "error");
      return;
    }
    const tx = AppState.lastTransaction;
    if (!tx) return;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: [80, 150] });

    doc.setFont("courier", "normal");
    doc.setFontSize(12);
    doc.text("BAYARKITA", 40, 12, { align: "center" });
    doc.setFontSize(9);
    doc.text("Bukti Pembayaran", 40, 18, { align: "center" });
    doc.line(5, 22, 75, 22);

    let y = 30;
    const rows = [
      ["No. Transaksi", tx.id],
      ["Tanggal", Utils.formatDateTime(tx.date)],
      ["Layanan", tx.title],
      ["Metode", methodLabel(tx.method) + (tx.bank ? " - " + tx.bank : "")],
    ];
    rows.forEach(([label, val]) => {
      doc.setFontSize(8);
      doc.text(label, 5, y);
      const lines = doc.splitTextToSize(String(val), 40);
      doc.text(lines, 75, y, { align: "right" });
      y += 6 * lines.length;
    });

    doc.line(5, y, 75, y);
    y += 7;
    doc.setFontSize(11);
    doc.text("TOTAL", 5, y);
    doc.text(Utils.formatCurrency(tx.amount), 75, y, { align: "right" });
    y += 10;
    doc.setFontSize(7);
    doc.text("Terima kasih telah bertransaksi di BayarKita", 40, y, { align: "center" });

    doc.save(`Struk-${tx.id}.pdf`);
    Utils.toast("Struk PDF berhasil diunduh", "success");
  });

  document.getElementById("closeReceiptBtn").addEventListener("click", () => {
    Utils.closeModal("receiptModal");
  });
}

/* ======================================================================
   9. RIWAYAT TRANSAKSI + STATISTIK
   ====================================================================== */
let historyChart = null;

function bindHistoryControls() {
  Utils.qsa("[data-history-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      AppState.historyFilter = btn.dataset.historyFilter;
      Utils.qsa("[data-history-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderHistory();
    });
  });

  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    Utils.openModal("confirmClearModal");
  });

  document.getElementById("confirmClearBtn").addEventListener("click", () => {
    Storage.clearTransactions();
    Utils.closeModal("confirmClearModal");
    Utils.toast("Riwayat transaksi dihapus", "info");
    renderHistory();
    renderDashboard();
  });
}

function renderHistory() {
  const all = Storage.getMyTransactions();
  const filter = AppState.historyFilter;
  const query = (AppState.searchQuery || "").toLowerCase();
  
  let list = filter === "all" ? all : all.filter((t) => t.category === filter);

  if (query) {
    list = list.filter((t) => {
      const q = query.toLowerCase();
      return (
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.id && t.id.toLowerCase().includes(q)) ||
        (t.amount && t.amount.toString().includes(q)) ||
        (t.category && t.category.toLowerCase().includes(q))
      );
    });
  }

  const tbody = document.getElementById("historyTableBody");
  const emptyEl = document.getElementById("historyEmpty");

  if (list.length === 0) {
    tbody.innerHTML = "";
    emptyEl.classList.remove("is-hidden");
  } else {
    emptyEl.classList.add("is-hidden");
    tbody.innerHTML = list
      .map(
        (tx) => `
        <tr>
          <td class="mono">${tx.id}</td>
          <td>
            <span class="tag tag--${tx.category}">${categoryLabel(tx.category)}</span><br>
            <span>${Utils.escapeHtml(tx.title)}</span>
          </td>
          <td>${Utils.formatDateTime(tx.date)}</td>
          <td>${methodLabel(tx.method)}</td>
          <td class="mono text-right">${Utils.formatCurrency(tx.amount)}</td>
          <td><span class="status-badge status-badge--paid">Sukses</span></td>
        </tr>`
      )
      .join("");
  }

  document.getElementById("historyTotalCount").textContent = list.length;
  document.getElementById("historyTotalAmount").textContent = Utils.formatCurrency(list.reduce((s, t) => s + t.amount, 0));

  renderHistoryChart(all);
}

function categoryLabel(cat) {
  return { pln: "Listrik", pdam: "PDAM", internet: "Internet", seminar: "Seminar", spp: "SPP", pulsa: "Pulsa/Data", topup: "Top Up Saldo" }[cat] || cat;
}

function renderHistoryChart(transactions) {
  const canvas = document.getElementById("historyChart");
  if (!canvas || typeof Chart === "undefined") return;

  const totals = {};
  transactions.forEach((t) => (totals[t.category] = (totals[t.category] || 0) + t.amount));
  const labels = Object.keys(totals).map(categoryLabel);
  const values = Object.values(totals);

  if (historyChart) historyChart.destroy();
  if (values.length === 0) return;

  historyChart = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: ["#E2B15B", "#4DEDC9", "#3E6D9C", "#FFB4AB", "#B5CBC5", "#FFCD77"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: getComputedStyle(document.body).getPropertyValue("--color-on-surface-variant").trim() || "#D3C4B2",
            padding: 16,
            font: { family: "'Manrope', sans-serif", size: 12 },
          },
        },
      },
      cutout: "62%",
    },
  });
}

/* ======================================================================
   10. ADMIN PANEL — KELOLA PENGGUNA
   ====================================================================== */
function renderAdminUsers() {
  const user = Auth.getCurrentUser();
  if (!user || user.role !== "admin") return;

  const users = Auth.getAllUsers();
  const allTx = Storage.getTransactions();

  // Stats
  const statsEl = document.getElementById("adminStats");
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-card__icon stat-card__icon--gold"><span class="material-symbols-outlined">group</span></div>
        <div class="stat-card__info"><span>Total Pengguna</span><strong>${users.length}</strong></div>
      </div>
      <div class="stat-card">
        <div class="stat-card__icon stat-card__icon--teal"><span class="material-symbols-outlined">receipt_long</span></div>
        <div class="stat-card__info"><span>Total Transaksi</span><strong>${allTx.length}</strong></div>
      </div>
      <div class="stat-card">
        <div class="stat-card__icon stat-card__icon--secondary"><span class="material-symbols-outlined">payments</span></div>
        <div class="stat-card__info"><span>Volume Transaksi</span><strong>${Utils.formatCurrency(allTx.reduce((s, t) => s + t.amount, 0))}</strong></div>
      </div>
    `;
  }

  // Users table
  const tbody = document.getElementById("adminUsersTableBody");
  if (!tbody) return;

  tbody.innerHTML = users
    .map(
      (u) => `
      <tr>
        <td><strong>${Utils.escapeHtml(u.name)}</strong></td>
        <td class="mono">${Utils.escapeHtml(u.email)}</td>
        <td>
          <div class="user-actions">
            <select data-role-email="${u.email}" ${u.email === user.email ? "disabled" : ""}>
              <option value="admin" ${u.role === "admin" ? "selected" : ""}>Admin</option>
              <option value="staff" ${u.role === "staff" ? "selected" : ""}>Staff</option>
              <option value="user" ${u.role === "user" ? "selected" : ""}>User</option>
            </select>
          </div>
        </td>
        <td>${Utils.formatDateTime(u.createdAt)}</td>
        <td>
          ${
            u.email !== user.email
              ? `<button class="btn btn--danger-outline btn--sm" data-delete-email="${u.email}">
                  <span class="material-symbols-outlined">delete</span>
                </button>`
              : '<span class="text-muted">—</span>'
          }
        </td>
      </tr>`
    )
    .join("");

  // Bind role change
  Utils.qsa("[data-role-email]", tbody).forEach((select) => {
    select.addEventListener("change", () => {
      const result = Auth.updateUserRole(select.dataset.roleEmail, select.value);
      if (result.ok) {
        Utils.toast(result.message, "success");
      } else {
        Utils.toast(result.message, "error");
      }
    });
  });

  // Bind delete
  Utils.qsa("[data-delete-email]", tbody).forEach((btn) => {
    btn.addEventListener("click", () => {
      const result = Auth.deleteUser(btn.dataset.deleteEmail);
      if (result.ok) {
        Utils.toast(result.message, "success");
        renderAdminUsers();
      } else {
        Utils.toast(result.message, "error");
      }
    });
  });
}

/* ======================================================================
   11. STAFF PANEL — SEMUA TRANSAKSI
   ====================================================================== */
function renderStaffTransactions() {
  const user = Auth.getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) return;

  const all = Storage.getTransactions();
  const tbody = document.getElementById("staffTxTableBody");
  const emptyEl = document.getElementById("staffTxEmpty");

  if (!tbody) return;

  if (all.length === 0) {
    tbody.innerHTML = "";
    if (emptyEl) emptyEl.classList.remove("is-hidden");
  } else {
    if (emptyEl) emptyEl.classList.add("is-hidden");
    tbody.innerHTML = all
      .map(
        (tx) => `
        <tr>
          <td class="mono">${tx.id}</td>
          <td>${Utils.escapeHtml(tx.userName || "—")}</td>
          <td>
            <span class="tag">${categoryLabel(tx.category)}</span><br>
            <span>${Utils.escapeHtml(tx.title)}</span>
          </td>
          <td>${Utils.formatDateTime(tx.date)}</td>
          <td>${methodLabel(tx.method)}</td>
          <td class="mono text-right">${Utils.formatCurrency(tx.amount)}</td>
          <td><span class="status-badge status-badge--paid">Sukses</span></td>
        </tr>`
      )
      .join("");
  }
}

/* ======================================================================
   12. TEMA (DARK / LIGHT) & MISC
   ====================================================================== */
function initTheme() {
  const theme = Storage.getTheme();
  document.documentElement.setAttribute("data-theme", theme);
  const toggle = document.getElementById("themeToggle");
  if (toggle) toggle.checked = theme === "dark";
}

function bindThemeToggle() {
  const toggle = document.getElementById("themeToggle");
  if (!toggle) return;
  toggle.addEventListener("change", () => {
    const theme = toggle.checked ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    Storage.setTheme(theme);
    if (AppState.activeSection === "riwayat") renderHistory();
  });
}
