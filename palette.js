(() => {
  "use strict";
  const KEY = "olympiad-palette";
  const palettes = [
    {id:"arctic",name:"Arctic",color:"#54e9ff"},
    {id:"emerald",name:"Emerald",color:"#54e6ad"},
    {id:"violet",name:"Violet",color:"#b89aff"},
    {id:"rose",name:"Rose",color:"#ff83b5"},
    {id:"amber",name:"Amber",color:"#ffc66d"},
    {id:"mono",name:"Monochrome",color:"#c4d0dc"}
  ];
  const root = document.documentElement;
  function read() {
    try {
      const saved = localStorage.getItem(KEY);
      return palettes.some(p => p.id === saved) ? saved : "arctic";
    } catch (_) { return "arctic"; }
  }
  function apply(id, save) {
    const selected = palettes.some(p => p.id === id) ? id : "arctic";
    root.dataset.palette = selected;
    if (save) { try { localStorage.setItem(KEY, selected); } catch (_) {} }
    document.querySelectorAll(".palette-choice").forEach(button => {
      const active = button.dataset.paletteChoice === selected;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("is-active", active);
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const colors = {arctic:"#030914",emerald:"#061710",violet:"#100b20",rose:"#1c0b17",amber:"#1c1408",mono:"#101820"};
      const light = root.dataset.theme === "light";
      meta.content = light ? "#eaf2f7" : colors[selected];
    }
  }
  function mount() {
    if (document.querySelector(".palette-settings")) return;
    const bar = document.createElement("section");
    bar.className = "palette-settings";
    bar.setAttribute("aria-label", "اختيار ألوان الموقع");
    bar.innerHTML = '<span class="palette-settings-label"><span class="palette-settings-led"></span> PALETTE / الألوان</span><div class="palette-options" role="group" aria-label="اختر لوحة الألوان">' +
      palettes.map(p => '<button type="button" class="palette-choice" data-palette-choice="' + p.id + '" aria-label="' + p.name + '" title="' + p.name + '" aria-pressed="false"><span style="--swatch:' + p.color + '"></span><span class="palette-choice-name">' + p.name + '</span></button>').join("") +
      '</div><span class="palette-settings-hint">SAVED LOCALLY</span>';
    const shell = document.querySelector(".site-shell");
    if (shell && shell.parentNode) shell.parentNode.insertBefore(bar, shell);
    else document.body.insertBefore(bar, document.body.firstChild);
    bar.addEventListener("click", event => {
      const button = event.target.closest("[data-palette-choice]");
      if (button) apply(button.dataset.paletteChoice, true);
    });
    apply(read(), false);
  }
  apply(read(), false);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, {once:true});
  else mount();
  document.addEventListener("olympiadthemechange", () => apply(root.dataset.palette || read(), false));
})();