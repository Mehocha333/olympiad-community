(() => {
  "use strict";
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  let scheduled = false;
  function updateDepth() {
    scheduled = false;
    const offset = Math.min(window.scrollY * 0.055, 48);
    document.documentElement.style.setProperty("--console-depth-y", (-offset).toFixed(1) + "px");
  }
  function onScroll() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateDepth);
  }
  updateDepth();
  window.addEventListener("scroll", onScroll, {passive:true});
  window.addEventListener("resize", onScroll, {passive:true});
})();
