(() => {
  "use strict";

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (reducedMotion.matches || !finePointer.matches) return;

  const targetSelector = [
    ".site-header", ".hero", ".page-intro", ".section-heading",
    ".portal-card", ".lesson-card", ".network-section", ".network-card",
    ".paper-section", ".pdf-viewer-heading",
    ".nav a", ".action-button", ".network-link",
    ".search-field", ".filter-field", ".paper-file-actions a",
    ".audio-toggle", ".theme-toggle"
  ].join(",");

  const cardSelector = ".portal-card,.lesson-card,.network-card,.paper-section";

  const aura = document.createElement("div");
  aura.className = "cursor-aura";
  aura.setAttribute("aria-hidden", "true");
  document.body.appendChild(aura);

  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let activeTarget = null;
  let framePending = false;

  function clearTarget() {
    if (!activeTarget) return;
    activeTarget.classList.remove("pointer-reactive", "is-pointer-active");
    activeTarget.style.removeProperty("--pointer-shift-x");
    activeTarget.style.removeProperty("--pointer-shift-y");
    activeTarget.style.removeProperty("--pointer-scale");
    const logo = activeTarget.querySelector(".hero-visual .visual-center");
    if (logo) {
      logo.style.removeProperty("--hero-logo-shift-x");
      logo.style.removeProperty("--hero-logo-shift-y");
    }
    activeTarget = null;
  }

  function paint() {
    framePending = false;
    aura.style.transform = "translate3d(" + pointerX + "px," + pointerY + "px,0)";
    aura.classList.add("is-visible");
  }

  function schedulePaint() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(paint);
  }

  function updateTarget(target, x, y) {
    if (target !== activeTarget) {
      clearTarget();
      activeTarget = target;
      if (activeTarget) {
        activeTarget.classList.add("pointer-reactive", "is-pointer-active");
      }
    }
    if (!target) return;

    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (y - rect.top) / rect.height));
    const amplitude = target.matches(cardSelector) ? 2.5 :
      target.matches(".site-header,.hero,.page-intro,.network-section") ? 1.35 : 1.8;

    target.style.setProperty("--pointer-shift-x", ((nx - .5) * amplitude).toFixed(2) + "px");
    target.style.setProperty("--pointer-shift-y", ((ny - .5) * amplitude).toFixed(2) + "px");

    if (target.matches(".hero")) {
      const visual = target.querySelector(".hero-visual");
      const logo = visual && visual.querySelector(".visual-center");
      if (visual && logo) {
        const visualRect = visual.getBoundingClientRect();
        const vx = Math.max(0, Math.min(1, (x - visualRect.left) / visualRect.width));
        const vy = Math.max(0, Math.min(1, (y - visualRect.top) / visualRect.height));
        logo.style.setProperty("--hero-logo-shift-x", ((.5 - vx) * 9).toFixed(2) + "px");
        logo.style.setProperty("--hero-logo-shift-y", ((.5 - vy) * 9).toFixed(2) + "px");
      }
    }
  }

  document.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    pointerX = event.clientX;
    pointerY = event.clientY;

    const target = event.target instanceof Element
      ? event.target.closest(targetSelector)
      : null;
    updateTarget(target, pointerX, pointerY);
    schedulePaint();
  }, { passive: true });

  document.addEventListener("pointerleave", event => {
    if (event.target === document.documentElement || event.target === document.body) {
      clearTarget();
      aura.classList.remove("is-visible");
    }
  });

  window.addEventListener("blur", () => {
    clearTarget();
    aura.classList.remove("is-visible");
  });

  window.addEventListener("resize", () => {
    clearTarget();
    aura.classList.remove("is-visible");
  }, { passive: true });

  reducedMotion.addEventListener?.("change", event => {
    if (event.matches) {
      clearTarget();
      aura.remove();
    }
  });
})();
