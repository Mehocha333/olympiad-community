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

  for (let value = 0; value <= 100; value += 2) {
    const tick = document.createElement("span");
    tick.className = "scroll-ruler__tick";
    tick.style.setProperty("--tick-position", value + "%");
    if (value % 10 === 0) tick.classList.add("is-major");
    if (value % 20 === 0) {
      tick.classList.add("is-labelled");
      const label = document.createElement("span");
      label.className = "scroll-ruler__label";
      label.style.setProperty("--tick-position", value + "%");
      label.textContent = String(value);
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

  function maxScroll() {
    const height = Math.max(root.scrollHeight, document.body.scrollHeight);
    return Math.max(0, height - window.innerHeight);
  }

  function setProgress(value) {
    const progress = Math.max(0, Math.min(100, value));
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

  function moveToPointer(clientY) {
    const bounds = scale.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height));
    window.scrollTo(0, ratio * maxScroll());
    scheduleUpdate();
  }

  ruler.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if (maxScroll() <= 8) return;
    event.preventDefault();
    dragging = true;
    dragPointer = event.pointerId;
    previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    ruler.focus({ preventScroll: true });
    ruler.setPointerCapture(event.pointerId);
    moveToPointer(event.clientY);
  });

  ruler.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== dragPointer) return;
    moveToPointer(event.clientY);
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
    window.scrollTo({ top: Math.max(0, Math.min(maxScroll(), target)), behavior: reduceMotion.matches ? "auto" : "smooth" });
  });

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("load", scheduleUpdate, { once: true });
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(document.body);
    observer.observe(root);
  }
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", scheduleUpdate);
  scheduleUpdate();
})();
