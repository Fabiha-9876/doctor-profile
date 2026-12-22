// Shared helpers for the public site and the admin panel.
(function () {
  const API = (window.SITE_CONFIG && window.SITE_CONFIG.API_URL || "").trim();
  const DEMO = !API;
  const DEMO_KEY = "doctor_site_demo_data";

  async function loadProfile() {
    if (DEMO) {
      const local = localStorage.getItem(DEMO_KEY);
      if (local) return JSON.parse(local);
      const r = await fetch("data/sample.json", { cache: "no-store" });
      return r.json();
    }
    const r = await fetch(API + "?t=" + Date.now());
    if (!r.ok) throw new Error("Server error " + r.status);
    return r.json();
  }

  // Apps Script accepts text/plain POST without a CORS preflight.
  async function call(action, payload) {
    if (DEMO) {
      if (payload.password !== "demo") return { ok: false, error: "Incorrect password (demo password: demo)" };
      if (action === "save") localStorage.setItem(DEMO_KEY, JSON.stringify(payload.data));
      if (action === "changePassword") return { ok: false, error: "Password cannot be changed in demo mode." };
      return { ok: true };
    }
    const r = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ action }, payload))
    });
    const res = await r.json();
    // Server messages are in Banglish; show them in English.
    const EN = {
      "Password vul": "Incorrect password",
      "Onek bar vul password. 15 minute pore try korun.": "Too many wrong attempts. Please try again in 15 minutes.",
      "Kompokkhe 8 okkhor din.": "Please use at least 8 characters.",
      "Data nai": "No data to save"
    };
    if (res && res.error && EN[res.error]) res.error = EN[res.error];
    return res;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function safeUrl(u) {
    u = String(u || "").trim();
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^data:image\//i.test(u)) return u;
    return "";
  }

  window.Site = { API, DEMO, loadProfile, call, esc, safeUrl };
})();
