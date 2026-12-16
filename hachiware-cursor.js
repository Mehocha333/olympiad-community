(() => {
  "use strict";
  const support = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!support.matches) return;

  const SIZE = 48;
  const SCALE = SIZE / 32;
  const variants = {
    default: { src: "assets/cursors/hachiware-default.png", x: 0, y: 0 },
    link: { src: "assets/cursors/hachiware-link.png", x: 3, y: 0 },
    text: { src: "assets/cursors/hachiware-text.png", x: 4, y: 4 }
  };
  const cursor = document.createElement("div");
  cursor.className = "hachiware-cursor";
  cursor.setAttribute("aria-hidden", "true");
  const image = document.createElement("img");
  image.alt = "";
  image.draggable = false;
  image.width = SIZE;
  image.height = SIZE;
  cursor.appendChild(image);
  document.body.appendChild(cursor);
  document.documentElement.classList.add("has-hachiware-cursor");

  let mode = "";
  let hotX = 0;
  let hotY = 0;
  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let frame = 0;
  let active = false;

  function setMode(next) {
    if (!variants[next] || mode === next) return;
    mode = next;
    const variant = variants[next];
    image.src = variant.src;
    hotX = variant.x * SCALE;
    hotY = variant.y * SCALE;
  }

  function modeFor(target) {
    if (!(target instanceof Element)) return "default";
    if (target.closest('[aria-busy="true"],[data-loading="true"],.is-loading')) return "default";
    if (target.closest('textarea,[contenteditable="true"],[role="textbox"],input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])')) return "text";
    if (target.closest("a,button,[role='button'],summary,select,label,[data-cursor='link']")) return "link";
    return "default";
  }

  function render() {
    frame = 0;
    const dx = targetX - currentX;
    const dy = targetY - currentY;
    currentX += dx * 0.62;
    currentY += dy * 0.62;
    cursor.style.transform = `translate3d(${currentX - hotX}px,${currentY - hotY}px,0)`;
    if (Math.abs(dx) > 0.18 || Math.abs(dy) > 0.18) frame = requestAnimationFrame(render);
  }

  function hide() {
    active = false;
    cursor.classList.remove("is-visible", "is-pressed");
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  function updatePosition(event) {
    if (event.pointerType === "touch") return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest("iframe")) {
      hide();
      return;
    }
    targetX = event.clientX;
    targetY = event.clientY;
    setMode(modeFor(target));
    if (!active) {
      active = true;
      currentX = targetX;
      currentY = targetY;
      cursor.classList.add("is-visible");
      cursor.style.transform = `translate3d(${currentX - hotX}px,${currentY - hotY}px,0)`;
    }
    if (!frame) frame = requestAnimationFrame(render);
  }

  document.addEventListener("pointermove", updatePosition, { passive: true });
  document.addEventListener("pointerdown", () => cursor.classList.add("is-pressed"), { passive: true });
  document.addEventListener("pointerup", () => cursor.classList.remove("is-pressed"), { passive: true });
  window.addEventListener("blur", hide);
  document.documentElement.addEventListener("mouseleave", hide);
  document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
  if (support.addEventListener) support.addEventListener("change", (event) => {
    if (!event.matches) {
      hide();
      document.documentElement.classList.remove("has-hachiware-cursor");
    }
  });
})();
