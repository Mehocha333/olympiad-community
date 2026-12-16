(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (reduceMotion.matches || !finePointer.matches) return;

  const surfaceSelector = [
    ".site-header", ".hero", ".page-intro", ".section-heading",
    ".portal-card", ".lesson-card", ".network-section", ".network-card",
    ".paper-section", ".pdf-viewer-heading", ".pdf-frame-wrap",
    ".nav a", ".action-button", ".network-link",
    ".search-field", ".filter-field", ".paper-file-actions a",
    ".audio-toggle", ".theme-toggle"
  ].join(",");

  const light = document.createElement("div");
  light.className = "cursor-light";
  light.setAttribute("aria-hidden", "true");
  document.body.appendChild(light);

  let x = 0;
  let y = 0;
  let nextTarget = null;
  let activeTarget = null;
  let raf = 0;

  function resetTarget() {
    if (!activeTarget) return;
    activeTarget.classList.remove("cursor-responsive");
    activeTarget.style.removeProperty("--cursor-move-x");
    activeTarget.style.removeProperty("--cursor-move-y");
    activeTarget = null;
  }

  function applyFrame() {
    raf = 0;
    light.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    light.classList.add("is-active");

    if (nextTarget !== activeTarget) {
      resetTarget();
      activeTarget = nextTarget;
      if (activeTarget) activeTarget.classList.add("cursor-responsive");
    }

    if (!activeTarget || !activeTarget.isConnected) {
      resetTarget();
      return;
    }

    const rect = activeTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (y - rect.top) / rect.height));
    const amount = activeTarget.matches(".portal-card,.lesson-card,.network-card,.paper-section") ? 1.4 : 0.85;

    activeTarget.style.setProperty("--cursor-move-x", ((nx - .5) * amount).toFixed(2) + "px");
    activeTarget.style.setProperty("--cursor-move-y", ((ny - .5) * amount).toFixed(2) + "px");
  }

  function scheduleFrame() {
    if (!raf) raf = window.requestAnimationFrame(applyFrame);
  }

  document.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    x = event.clientX;
    y = event.clientY;
    nextTarget = event.target instanceof Element
      ? event.target.closest(surfaceSelector)
      : null;
    scheduleFrame();
  }, { passive: true });

  function resetEffects() {
    nextTarget = null;
    resetTarget();
    light.classList.remove("is-active");
  }

  document.addEventListener("pointerout", event => {
    if (!event.relatedTarget || !document.documentElement.contains(event.relatedTarget)) {
      resetEffects();
    }
  });
  window.addEventListener("blur", resetEffects);
  window.addEventListener("pagehide", resetEffects);

  reduceMotion.addEventListener?.("change", event => {
    if (event.matches) {
      resetEffects();
      light.remove();
    }
  });
})();
