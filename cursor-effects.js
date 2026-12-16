(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (reducedMotion.matches || !finePointer.matches) return;

  const targetSelector = [
    ".site-header", ".hero", ".hero-copy", ".hero-visual",
    ".page-intro", ".section-heading", ".portal-section",
    ".portal-card", ".lesson-grid", ".lesson-card",
    ".network-section", ".network-heading", ".network-card", ".network-card-head",
    ".paper-tools", ".search-field", ".filter-field", ".papers-library",
    ".paper-section", ".paper-file", ".pdf-viewer-heading", ".pdf-frame-wrap",
    ".nav a", ".action-button", ".network-link", ".paper-file-actions a",
    ".audio-toggle", ".theme-toggle"
  ].join(",");

  const cardSelector = ".portal-card,.lesson-card,.network-card,.paper-section,.paper-file";
  const largeSelector = ".site-header,.hero,.page-intro,.portal-section,.network-section,.papers-library,.pdf-frame-wrap";
  const controlSelector = ".nav a,.action-button,.network-link,.search-field,.filter-field,.paper-file-actions a,.audio-toggle,.theme-toggle";

  const aura = document.createElement("div");
  aura.className = "cursor-aura";
  aura.setAttribute("aria-hidden", "true");
  document.body.appendChild(aura);

  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let activeTargets = [];
  let framePending = false;

  function resetTarget(target) {
    target.classList.remove("pointer-reactive", "is-pointer-active");
    [
      "--pointer-shift-x",
      "--pointer-shift-y",
      "--pointer-scale",
      "--pointer-tilt-axis",
      "--pointer-tilt-angle"
    ].forEach(property => target.style.removeProperty(property));

    const logo = target.matches(".hero")
      ? target.querySelector(".hero-visual .visual-center")
      : null;
    if (logo) {
      logo.style.removeProperty("--hero-logo-shift-x");
      logo.style.removeProperty("--hero-logo-shift-y");
    }
  }

  function clearTargets() {
    activeTargets.forEach(resetTarget);
    activeTargets = [];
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

  function getTargets(origin) {
    const targets = [];
    let node = origin instanceof Element ? origin : null;
    while (node && node !== document.body && node !== document.documentElement) {
      if (node.matches(targetSelector)) targets.push(node);
      node = node.parentElement;
    }
    return targets;
  }

  function setTilt(target, nx, ny) {
    let maxTilt = 1.15;
    if (target.matches(cardSelector)) maxTilt = 2.05;
    else if (target.matches(largeSelector)) maxTilt = 0.95;
    else if (target.matches(controlSelector)) maxTilt = 1.25;

    const tiltX = (0.5 - ny) * maxTilt;
    const tiltY = (nx - 0.5) * maxTilt;
    const angle = Math.hypot(tiltX, tiltY);

    if (angle < 0.035) {
      target.style.setProperty("--pointer-tilt-axis", "0 0 1");
      target.style.setProperty("--pointer-tilt-angle", "0deg");
      return;
    }

    // One axis-angle rotation combines the X and Y tilt without
    // overriding each element's existing hover transform.
    target.style.setProperty(
      "--pointer-tilt-axis",
      (tiltX / angle).toFixed(4) + " " + (tiltY / angle).toFixed(4) + " 0"
    );
    target.style.setProperty("--pointer-tilt-angle", angle.toFixed(3) + "deg");
  }

  function updateTargets(targets, x, y) {
    const nextSet = new Set(targets);
    activeTargets.forEach(target => {
      if (!nextSet.has(target)) resetTarget(target);
    });

    targets.forEach(target => {
      if (!activeTargets.includes(target)) {
        target.classList.add("pointer-reactive", "is-pointer-active");
      }

      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (y - rect.top) / rect.height));
      const shift = target.matches(cardSelector) ? 2.1 :
        target.matches(largeSelector) ? 1.05 : 1.35;

      target.style.setProperty("--pointer-shift-x", ((nx - 0.5) * shift).toFixed(2) + "px");
      target.style.setProperty("--pointer-shift-y", ((ny - 0.5) * shift).toFixed(2) + "px");
      setTilt(target, nx, ny);

      if (target.matches(".hero")) {
        const visual = target.querySelector(".hero-visual");
        const logo = visual && visual.querySelector(".visual-center");
        if (visual && logo) {
          const visualRect = visual.getBoundingClientRect();
          const vx = Math.max(0, Math.min(1, (x - visualRect.left) / visualRect.width));
          const vy = Math.max(0, Math.min(1, (y - visualRect.top) / visualRect.height));
          logo.style.setProperty("--hero-logo-shift-x", ((0.5 - vx) * 9).toFixed(2) + "px");
          logo.style.setProperty("--hero-logo-shift-y", ((0.5 - vy) * 9).toFixed(2) + "px");
        }
      }
    });

    activeTargets = targets;
  }

  document.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    updateTargets(getTargets(event.target), pointerX, pointerY);
    schedulePaint();
  }, { passive: true });

  function leavePage() {
    clearTargets();
    aura.classList.remove("is-visible");
  }

  document.addEventListener("pointerleave", event => {
    if (event.target === document.documentElement || event.target === document.body) leavePage();
  });
  window.addEventListener("blur", leavePage);
  window.addEventListener("resize", leavePage, { passive: true });

  reducedMotion.addEventListener?.("change", event => {
    if (event.matches) {
      leavePage();
      aura.remove();
    }
  });
})();
