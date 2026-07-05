/**
 * auth.js
 * -----------------------------------------------------------------------
 * Sistem autentikasi & manajemen role BayarKita.
 * Semua data user & session disimpan di localStorage (simulasi).
 * Role: admin | staff | user
 * -----------------------------------------------------------------------
 */

const AUTH_KEYS = {
  USERS: "bayarkita_users",
  SESSION: "bayarkita_session",
};

/* Default users yang di-seed saat pertama kali */
const DEFAULT_USERS = [
  {
    id: "u_admin_001",
    name: "Administrator",
    email: "admin@bayarkita.id",
    password: "admin123",
    role: "admin",
    avatar: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "u_staff_001",
    name: "Staff Keuangan",
    email: "staff@bayarkita.id",
    password: "staff123",
    role: "staff",
    avatar: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "u_user_001",
    name: "Ayu Lestari",
    email: "user@bayarkita.id",
    password: "user123",
    role: "user",
    avatar: "",
    createdAt: "2026-01-15T00:00:00.000Z",
  },
];

const Auth = {
  /* ---------------------- Init / Seed ---------------------- */
  init() {
    const existing = localStorage.getItem(AUTH_KEYS.USERS);
    if (!existing) {
      localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    }
  },

  /* ---------------------- User CRUD ---------------------- */
  getAllUsers() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEYS.USERS)) || [];
    } catch {
      return [];
    }
  },

  findUserByEmail(email) {
    return this.getAllUsers().find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
  },

  _saveUsers(users) {
    localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));
  },

  /* ---------------------- Update Profile ---------------------- */
  updateProfile(data) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return { ok: false, message: "Sesi tidak valid." };

    const users = this.getAllUsers();
    const idx = users.findIndex(u => u.id === currentUser.id);
    if (idx === -1) return { ok: false, message: "Pengguna tidak ditemukan." };

    // Update fields
    if (data.name !== undefined) users[idx].name = data.name.trim();
    if (data.nim !== undefined) users[idx].nim = data.nim.trim();
    if (data.jurusan !== undefined) users[idx].jurusan = data.jurusan.trim();
    if (data.bio !== undefined) users[idx].bio = data.bio.trim();
    if (data.avatar !== undefined) users[idx].avatar = data.avatar;

    this._saveUsers(users);

    // Update current session if it's the same user
    const session = JSON.parse(localStorage.getItem(AUTH_KEYS.SESSION));
    if (session && session.userId === currentUser.id) {
      // Update session logic here if needed
      localStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(session));
    }

    return { ok: true, message: "Profil berhasil diperbarui." };
  },

  /* ---------------------- Helpers ---------------------- */
  register(name, email, password, role = "user") {
    if (!name || !email || !password) {
      return { ok: false, message: "Semua field wajib diisi." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, message: "Format email tidak valid." };
    }
    if (password.length < 6) {
      return { ok: false, message: "Password minimal 6 karakter." };
    }
    if (this.findUserByEmail(email)) {
      return { ok: false, message: "Email sudah terdaftar." };
    }

    const validRoles = ["admin", "staff", "user"];
    if (!validRoles.includes(role)) role = "user";

    const user = {
      id: "u_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
      avatar: "",
      createdAt: new Date().toISOString(),
    };

    const users = this.getAllUsers();
    users.push(user);
    this._saveUsers(users);

    return { ok: true, user };
  },

  /* ---------------------- Login ---------------------- */
  login(email, password) {
    if (!email || !password) {
      return { ok: false, message: "Email dan password wajib diisi." };
    }

    const user = this.findUserByEmail(email);
    if (!user) {
      return { ok: false, message: "Email tidak terdaftar." };
    }
    if (user.password !== password) {
      return { ok: false, message: "Password salah." };
    }

    // Set session
    const session = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      loginAt: new Date().toISOString(),
    };
    localStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(session));

    return { ok: true, user, session };
  },

  /* ---------------------- Session ---------------------- */
  getCurrentUser() {
    try {
      const session = JSON.parse(localStorage.getItem(AUTH_KEYS.SESSION));
      if (!session) return null;
      // Refresh dari users list (bisa saja role berubah)
      const user = this.getAllUsers().find((u) => u.id === session.userId);
      return user || null;
    } catch {
      return null;
    }
  },

  getSession() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEYS.SESSION));
    } catch {
      return null;
    }
  },

  isLoggedIn() {
    return this.getCurrentUser() !== null;
  },

  logout() {
    localStorage.removeItem(AUTH_KEYS.SESSION);
    window.location.href = "login.html";
  },

  /* ---------------------- Admin actions ---------------------- */
  updateUserRole(email, newRole) {
    const current = this.getCurrentUser();
    if (!current || current.role !== "admin") {
      return { ok: false, message: "Hanya admin yang bisa mengubah role." };
    }

    const users = this.getAllUsers();
    const idx = users.findIndex(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (idx === -1) return { ok: false, message: "User tidak ditemukan." };

    const validRoles = ["admin", "staff", "user"];
    if (!validRoles.includes(newRole)) {
      return { ok: false, message: "Role tidak valid." };
    }

    users[idx].role = newRole;
    this._saveUsers(users);

    return { ok: true, message: `Role ${users[idx].name} diubah menjadi ${newRole}.` };
  },

  deleteUser(email) {
    const current = this.getCurrentUser();
    if (!current || current.role !== "admin") {
      return { ok: false, message: "Hanya admin yang bisa menghapus user." };
    }
    if (current.email.toLowerCase() === email.toLowerCase()) {
      return { ok: false, message: "Tidak bisa menghapus akun sendiri." };
    }

    const users = this.getAllUsers();
    const filtered = users.filter(
      (u) => u.email.toLowerCase() !== email.toLowerCase()
    );
    if (filtered.length === users.length) {
      return { ok: false, message: "User tidak ditemukan." };
    }

    this._saveUsers(filtered);
    return { ok: true, message: "User berhasil dihapus." };
  },

  /* ---------------------- Role helpers ---------------------- */
  getRoleLabel(role) {
    return { admin: "Administrator", staff: "Staff", user: "Pengguna" }[role] || role;
  },

  getRoleBadgeClass(role) {
    return {
      admin: "role-badge--admin",
      staff: "role-badge--staff",
      user: "role-badge--user",
    }[role] || "role-badge--user";
  },

  /* ---------------------- Guard ---------------------- */
  requireLogin() {
    if (!this.isLoggedIn()) {
      window.location.href = "login.html";
      return false;
    }
    return true;
  },
};

// Auto-init seed data
Auth.init();
