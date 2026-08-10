(() => {
  "use strict";

  const KEYS = {
    users: "central-users-v2",
    localSession: "central-auth-session-v2",
    tempSession: "central-auth-session-temp-v2",
    currentUser: "central-current-user-id-v2",
    role: "central-user-role-v2",
    activeCity: "central-active-city-v2"
  };

  const DEFAULT_USERS = [
    { id: "admin", name: "Alex Martins", email: "alex@central.local", role: "admin", unit: "Cerquilho", initials: "AM" },
    { id: "rafael-lima", name: "Rafael Lima", email: "rafael@central.local", role: "laboratorio", unit: "Cerquilho", initials: "RL" },
    { id: "mariana-costa", name: "Mariana Costa", email: "mariana@central.local", role: "financeiro", unit: "Cerquilho", initials: "MC" },
    { id: "bianca-souza", name: "Bianca Souza", email: "bianca@central.local", role: "colaborador", unit: "Cerquilho", initials: "BS" },
    { id: "gestor-tatui", name: "Lucas Ferreira", email: "lucas@central.local", role: "gestor", unit: "Tatuí", initials: "LF" },
    { id: "gerente-cerquilho", name: "Camila Rocha", email: "camila@central.local", role: "gerente", unit: "Cerquilho", initials: "CR" }
  ];
  function readJson(storage, key, fallback) {
    try { return JSON.parse(storage.getItem(key) || "null") ?? fallback; } catch { return fallback; }
  }
  function writeJson(storage, key, value) {
    try { storage.setItem(key, JSON.stringify(value)); } catch {}
  }
  function ensureUsers() {
    let users = readJson(localStorage, KEYS.users, null);
    if (!Array.isArray(users) || !users.length) users = DEFAULT_USERS.map(user => ({ ...user }));
    DEFAULT_USERS.forEach(defaultUser => {
      if (!users.some(user => user.id === defaultUser.id)) users.push({ ...defaultUser });
    });
    writeJson(localStorage, KEYS.users, users);
    return users;
  }
  function normalizeEmail(value) { return String(value || "").trim().toLowerCase(); }
  async function hashPassword(value) {
    const bytes = new TextEncoder().encode(String(value || ""));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, "0")).join("");
  }
  function getUsers() { return ensureUsers(); }
  function getSession() {
    const local = readJson(localStorage, KEYS.localSession, null);
    const temp = readJson(sessionStorage, KEYS.tempSession, null);
    const session = local || temp;
    if (!session?.userId) return null;
    if (session.expiresAt && session.expiresAt < Date.now()) {
      clearSession();
      return null;
    }
    const user = getUsers().find(item => item.id === session.userId);
    if (!user) {
      clearSession();
      return null;
    }
    return { ...session, ...user };
  }
  function clearSession() {
    try { localStorage.removeItem(KEYS.localSession); } catch {}
    try { sessionStorage.removeItem(KEYS.tempSession); } catch {}
  }
  async function login(email, password, remember = false) {
    const typedEmail = normalizeEmail(email);
    if (!typedEmail) throw new Error("Digite um e-mail para acessar o mostruário.");
    if (!String(password || "").trim()) throw new Error("Digite qualquer senha para continuar.");

    const users = getUsers();
    let user = users.find(item => normalizeEmail(item.email) === typedEmail);
    if (!user) {
      const display = typedEmail.split("@")[0].replace(/[._-]+/g, " ").trim();
      const name = display ? display.replace(/\w/g, c => c.toUpperCase()) : "Visitante Demo";
      user = {
        id: `demo-${Date.now().toString(36)}`,
        name,
        email: typedEmail,
        role: "admin",
        unit: "Cerquilho",
        initials: name.split(/\s+/).slice(0,2).map(p => p[0] || "").join("").toUpperCase() || "VD"
      };
      users.push(user);
      writeJson(localStorage, KEYS.users, users);
    }

    clearSession();
    const session = {
      userId: user.id,
      createdAt: Date.now(),
      expiresAt: Date.now() + (remember ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000)
    };
    writeJson(remember ? localStorage : sessionStorage, remember ? KEYS.localSession : KEYS.tempSession, session);
    localStorage.setItem(KEYS.currentUser, user.id);
    localStorage.setItem(KEYS.role, user.role || "admin");
    localStorage.setItem(KEYS.activeCity, user.unit || "Cerquilho");
    return user;
  }
  function logout() { clearSession(); }
  function isAuthenticated() { return Boolean(getSession()); }

  window.LAGLocalAuth = { KEYS, getUsers, getSession, login, logout, isAuthenticated };
})();
