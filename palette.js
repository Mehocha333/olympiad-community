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
  let picker = null;
  function read() {
    try {
      const saved = localStorage.getItem(KEY);
      return palettes.some(p => p.id === saved) ? saved : "arctic";
    } catch (_) { return "arctic"; }
  }
  function apply(id, save) {
    const selected = palettes.find(p => p.id === id) || palettes[0];
    root.dataset.palette = selected.id;
    if (save) { try { localStorage.setItem(KEY, selected.id); } catch (_) {} }
    if (picker) {
      picker.style.setProperty("--current-swatch", selected.color);
      const trigger = picker.querySelector(".palette-trigger");
      trigger.setAttribute("aria-label", "Choose color palette. Current: " + selected.name);
      trigger.title = "Palette: " + selected.name;
      picker.querySelectorAll(".palette-choice").forEach(button => {
        const active = button.dataset.paletteChoice === selected.id;
        button.setAttribute("aria-pressed", String(active));
        button.classList.toggle("is-active", active);
      });
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const colors = {arctic:"#030914",emerald:"#061710",violet:"#100b20",rose:"#1c0b17",amber:"#1c1408",mono:"#101820"};
      meta.content = root.dataset.theme === "light" ? "#eaf2f7" : colors[selected.id];
    }
  }
  function closePicker() {
    if (!picker) return;
    picker.dataset.open = "false";
    picker.querySelector(".palette-trigger").setAttribute("aria-expanded", "false");
  }
  function mount() {
    const header = document.querySelector(".site-header");
    if (!header || picker) return;
    picker = document.createElement("div");
    picker.className = "palette-picker";
    picker.dataset.open = "false";
    picker.innerHTML =
      '<button type="button" class="palette-trigger" aria-expanded="false" aria-haspopup="true" aria-label="Choose color palette">' +
        '<span class="palette-trigger-dot" aria-hidden="true"></span><span>PALETTE</span><span class="palette-trigger-caret" aria-hidden="true">⌄</span>' +
      '</button>' +
      '<div class="palette-options" role="group" aria-label="Color palettes">' +
        palettes.map(p => '<button type="button" class="palette-choice" data-palette-choice="' + p.id + '" aria-label="' + p.name + '" title="' + p.name + '" aria-pressed="false"><span style="--swatch:' + p.color + '"></span></button>').join("") +
      '</div>';
    header.appendChild(picker);
    picker.addEventListener("click", event => {
      const choice = event.target.closest("[data-palette-choice]");
      if (choice) {
        apply(choice.dataset.paletteChoice, true);
        closePicker();
        return;
      }
      if (event.target.closest(".palette-trigger")) {
        const open = picker.dataset.open !== "true";
        picker.dataset.open = String(open);
        picker.querySelector(".palette-trigger").setAttribute("aria-expanded", String(open));
      }
    });
    document.addEventListener("pointerdown", event => {
      if (picker && !picker.contains(event.target)) closePicker();
    });
    picker.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closePicker();
        picker.querySelector(".palette-trigger").focus();
      }
    });
    apply(read(), false);
  }
  apply(read(), false);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, {once:true});
  else mount();
  document.addEventListener("olympiadthemechange", () => apply(root.dataset.palette || read(), false));
})();