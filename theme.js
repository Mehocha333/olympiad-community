(() => {
"use strict";
const key="olympiad-theme",root=document.documentElement,meta=document.querySelector('meta[name="theme-color"]');
function read(){try{return localStorage.getItem(key)==="light"?"light":"dark"}catch(_){return "dark"}}
function apply(mode,save){const value=mode==="light"?"light":"dark";root.dataset.theme=value;root.style.colorScheme=value;if(meta)meta.content=value==="light"?"#f4f4f2":"#000";if(save)try{localStorage.setItem(key,value)}catch(_){}if(button){button.textContent=value==="dark"?"فاتح":"داكن";button.title=value==="dark"?"التبديل إلى الوضع الفاتح":"التبديل إلى الوضع الداكن";button.setAttribute("aria-label",button.title);button.setAttribute("aria-pressed",String(value==="light"))}}
let button=null;function mount(){const tools=document.querySelector(".nav-tools");if(!tools||button)return;button=document.createElement("button");button.type="button";button.className="theme-toggle";button.addEventListener("click",()=>apply(root.dataset.theme==="light"?"dark":"light",true));tools.append(button);apply(root.dataset.theme||read(),false)}
apply(read(),false);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();