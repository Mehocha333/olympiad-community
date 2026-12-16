(() => {
"use strict";
const key="olympiad-palette",root=document.documentElement;
const palettes=[["arctic","#1683ad"],["emerald","#218a62"],["violet","#7960b6"],["rose","#b6537d"],["amber","#a8761d"],["mono","#68737b"]];
function current(){try{const s=localStorage.getItem(key);return palettes.some(p=>p[0]===s)?s:"arctic"}catch(_){return "arctic"}}
function apply(id,save){const selected=palettes.find(p=>p[0]===id)||palettes[0];root.dataset.palette=selected[0];if(save)try{localStorage.setItem(key,selected[0])}catch(_){}document.querySelectorAll(".palette-choice").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.palette===selected[0])));const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=root.dataset.theme==="light"?"#f4f4f2":"#000"}
function mount(){const tools=document.querySelector(".nav-tools");if(!tools||tools.querySelector(".palette-controls"))return;const group=document.createElement("div");group.className="palette-controls";group.setAttribute("role","group");group.setAttribute("aria-label","ألوان الموقع");palettes.forEach(p=>{const b=document.createElement("button");b.type="button";b.className="palette-choice";b.dataset.palette=p[0];b.style.setProperty("--swatch",p[1]);b.title=p[0];b.setAttribute("aria-label","لون "+p[0]);b.addEventListener("click",()=>apply(p[0],true));group.append(b)});tools.append(group);apply(current(),false)}
apply(current(),false);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();