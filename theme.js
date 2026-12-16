(() => {
  "use strict";

  const STORAGE_KEY = "olympiad-theme";
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function readTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === "light" || saved === "dark" ? saved : "light";
    } catch (_) {
      return "light";
    }
  }

  function applyTheme(theme, persist) {
    const next = theme === "light" ? "light" : "dark";
    root.dataset.theme = next;
    root.style.colorScheme = next;
    if (metaTheme) metaTheme.setAttribute("content", next === "light" ? "#eaf2f7" : "#102434");
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    }
    if (toggle) {
      const light = next === "light";
      toggle.setAttribute("aria-pressed", String(light));
      toggle.setAttribute("aria-label", light ? "التبديل إلى الوضع الداكن" : "التبديل إلى الوضع الفاتح");
      toggle.title = light ? "Switch to dark mode" : "Switch to light mode";
      toggle.querySelector(".theme-label").textContent = light ? "الوضع الداكن" : "الوضع الفاتح";
      toggle.querySelector(".theme-icon").textContent = light ? "☾" : "☼";
      toggle.querySelector(".theme-meta").textContent = light ? "MODE / LIGHT" : "MODE / DARK";
    }
    document.dispatchEvent(new CustomEvent("olympiadthemechange", { detail: { theme: next } }));
  }

  let toggle = null;
  function mountToggle() {
    if (toggle || !document.body) return;
    toggle = document.createElement("button");
    toggle.className = "theme-toggle";
    toggle.type = "button";
    toggle.innerHTML = '<span class="theme-icon" aria-hidden="true">☼</span><span class="theme-label">الوضع الفاتح</span><span class="theme-meta">MODE / DARK</span>';
    toggle.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "light" ? "dark" : "light", true);
    });
    document.body.appendChild(toggle);
    applyTheme(root.dataset.theme || readTheme(), false);
  }

  applyTheme(readTheme(), false);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountToggle, { once: true });
  } else {
    mountToggle();
  }
})();
