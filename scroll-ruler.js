(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ruler = document.createElement("div");
  ruler.className = "scroll-ruler";
  ruler.setAttribute("role", "scrollbar");
  ruler.setAttribute("aria-label", "Page scroll position");
  ruler.setAttribute("aria-orientation", "vertical");
  ruler.setAttribute("aria-valuemin", "0");
  ruler.setAttribute("aria-valuemax", "100");
  ruler.setAttribute("aria-valuenow", "0");
  ruler.setAttribute("aria-valuetext", "0 percent");
  ruler.tabIndex = 0;

  const readout = document.createElement("span");
  readout.className = "scroll-ruler__readout";
  readout.textContent = "00%";

  const scale = document.createElement("div");
  scale.className = "scroll-ruler__scale";
  scale.setAttribute("aria-hidden", "true");

  const fill = document.createElement("span");
  fill.className = "scroll-ruler__progress";
  const marker = document.createElement("span");
  marker.className = "scroll-ruler__marker";

  for (let value = 0; value <= 100; value += 1) {
    const tick = document.createElement("span");
    tick.className = "scroll-ruler__tick";
    tick.style.setProperty("--tick-position", value + "%");
    if (value % 2 === 0) tick.classList.add("is-mid");
    if (value % 5 === 0) tick.classList.add("is-major");
    if (value % 10 === 0) {
      tick.classList.add("is-labelled");
      const label = document.createElement("span");
      label.className = "scroll-ruler__label";
      label.style.setProperty("--tick-position", value + "%");
      label.textContent = String(value).padStart(2, "0");
      if (value === 0) label.classList.add("is-first");
      if (value === 100) label.classList.add("is-last");
      scale.appendChild(label);
    }
    scale.appendChild(tick);
  }

  scale.append(fill, marker);
  ruler.append(readout, scale);
  document.body.appendChild(ruler);

  let frame = 0;
  let dragging = false;
  let dragPointer = null;
  let previousScrollBehavior = "";
  let wheelFrame = 0;
  let wheelTarget = 0;
  let wheelLastTime = 0;
  let wheelRestoreBehavior = null;

  function maxScroll() {
    const height = Math.max(root.scrollHeight, document.body.scrollHeight);
    return Math.max(0, height - window.innerHeight);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function setProgress(value) {
    const progress = clamp(value, 0, 100);
    const rounded = Math.round(progress);
    ruler.style.setProperty("--scroll-progress", progress + "%");
    readout.textContent = String(rounded).padStart(2, "0") + "%";
    ruler.setAttribute("aria-valuenow", String(rounded));
    ruler.setAttribute("aria-valuetext", rounded + " percent");
  }

  function update() {
    frame = 0;
    const total = maxScroll();
    const canScroll = total > 8;
    ruler.classList.toggle("is-visible", canScroll);
    ruler.setAttribute("aria-hidden", canScroll ? "false" : "true");
    ruler.tabIndex = canScroll ? 0 : -1;
    if (canScroll) setProgress((window.scrollY / total) * 100);
    else setProgress(0);
  }

  function scheduleUpdate() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  function stopWheelAnimation() {
    if (wheelFrame) cancelAnimationFrame(wheelFrame);
    wheelFrame = 0;
    if (wheelRestoreBehavior !== null) {
      root.style.scrollBehavior = wheelRestoreBehavior;
      wheelRestoreBehavior = null;
    }
    scheduleUpdate();
  }

  function animateWheel(time) {
    const elapsed = Math.min(48, Math.max(1, time - (wheelLastTime || time - 16)));
    wheelLastTime = time;
    const current = window.scrollY;
    const remaining = wheelTarget - current;
    const easing = 1 - Math.exp(-elapsed / 115);
    const next = current + remaining * easing;
    window.scrollTo(0, next);

    if (Math.abs(remaining) < 0.7) {
      window.scrollTo(0, wheelTarget);
      wheelFrame = 0;
      if (wheelRestoreBehavior !== null) {
        root.style.scrollBehavior = wheelRestoreBehavior;
        wheelRestoreBehavior = null;
      }
      scheduleUpdate();
      return;
    }
    wheelFrame = requestAnimationFrame(animateWheel);
  }

  function onWheel(event) {
    if (reduceMotion.matches || dragging || event.ctrlKey || event.deltaX !== 0) return;
    const discreteWheel = event.deltaMode === 1 ||
      (event.deltaMode === 0 && Math.abs(event.deltaY) >= 70 && Number.isInteger(event.deltaY));
    if (!discreteWheel || event.deltaY === 0) return;
    if (event.target.closest && event.target.closest("input,textarea,select,iframe,[contenteditable='true']")) return;

    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    const total = maxScroll();
    const base = wheelFrame ? wheelTarget : window.scrollY;
    const target = clamp(base + delta * 0.82, 0, total);
    if (target === base) return;

    event.preventDefault();
    if (!wheelFrame) {
      wheelRestoreBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      wheelTarget = window.scrollY;
      wheelLastTime = performance.now();
      wheelFrame = requestAnimationFrame(animateWheel);
    }
    wheelTarget = target;
  }

  function moveToPointer(clientY) {
    stopWheelAnimation();
    const bounds = scale.getBoundingClientRect();
    const ratio = clamp((clientY - bounds.top) / bounds.height, 0, 1);
    window.scrollTo(0, ratio * maxScroll());
    scheduleUpdate();
  }

  ruler.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if (maxScroll() <= 8) return;
    event.preventDefault();
    stopWheelAnimation();
    dragging = true;
    dragPointer = event.pointerId;
    previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    ruler.focus({ preventScroll: true });
    ruler.setPointerCapture(event.pointerId);
    const target = event.target;
    if (target !== ruler && !scale.contains(target)) {
      const bounds = scale.getBoundingClientRect();
      moveToPointer(clamp(event.clientY, bounds.top, bounds.bottom));
    } else {
      moveToPointer(event.clientY);
    }
  });

  ruler.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== dragPointer) return;
    const bounds = scale.getBoundingClientRect();
    moveToPointer(clamp(event.clientY, bounds.top, bounds.bottom));
  });

  function endDrag(event) {
    if (!dragging || (event && event.pointerId !== dragPointer)) return;
    dragging = false;
    if (ruler.hasPointerCapture(dragPointer)) ruler.releasePointerCapture(dragPointer);
    dragPointer = null;
    root.style.scrollBehavior = previousScrollBehavior;
    scheduleUpdate();
  }
  ruler.addEventListener("pointerup", endDrag);
  ruler.addEventListener("pointercancel", endDrag);
  ruler.addEventListener("lostpointercapture", endDrag);

  ruler.addEventListener("keydown", (event) => {
    if (maxScroll() <= 8) return;
    stopWheelAnimation();
    const current = window.scrollY;
    let target = null;
    switch (event.key) {
      case "ArrowUp": target = current - 48; break;
      case "ArrowDown": target = current + 48; break;
      case "PageUp": target = current - window.innerHeight * 0.85; break;
      case "PageDown": target = current + window.innerHeight * 0.85; break;
      case "Home": target = 0; break;
      case "End": target = maxScroll(); break;
      default: return;
    }
    event.preventDefault();
    window.scrollTo({ top: clamp(target, 0, maxScroll()), behavior: reduceMotion.matches ? "auto" : "smooth" });
  });

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("load", scheduleUpdate, { once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopWheelAnimation();
  });
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(document.body);
    observer.observe(root);
  }
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", scheduleUpdate);
  scheduleUpdate();
})();
