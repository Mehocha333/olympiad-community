(() => {
"use strict";
const root=document.documentElement;
const palettes=[
  ["arctic","#1683ad"],["emerald","#218a62"],["violet","#7960b6"],
  ["rose","#b6537d"],["amber","#a8761d"],["mono","#68737b"]
];
const fonts=[
  ["arial","Arial", 'Arial,Tahoma,sans-serif'],
  ["tahoma","Tahoma", 'Tahoma,Arial,sans-serif'],
  ["georgia","Georgia", 'Georgia,"Times New Roman",Tahoma,serif'],
  ["verdana","Verdana", 'Verdana,Tahoma,sans-serif'],
  ["trebuchet","Trebuchet", '"Trebuchet MS",Tahoma,sans-serif'],
  ["mono","Monospace", '"Courier New",monospace']
];
function saved(key,valid,fallback){try{const value=localStorage.getItem(key);return valid.some(item=>item[0]===value)?value:fallback}catch(_){return fallback}}
function applyPalette(id,persist){
  const choice=palettes.find(item=>item[0]===id)||palettes[0];
  root.dataset.palette=choice[0];
  if(persist)try{localStorage.setItem("olympiad-palette",choice[0])}catch(_){}
  document.querySelectorAll(".palette-choice").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.palette===choice[0])));
}
function applyFont(id,persist){
  const choice=fonts.find(item=>item[0]===id)||fonts[0];
  root.dataset.font=choice[0];
  if(persist)try{localStorage.setItem("olympiad-font",choice[0])}catch(_){}
  document.querySelectorAll(".font-choice").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.fontChoice===choice[0])));
}
function button(label,title,className){
  const element=document.createElement("button");
  element.type="button";element.className=className;element.title=title;
  element.setAttribute("aria-label",title);element.setAttribute("aria-pressed","false");
  if(label)element.textContent=label;
  return element;
}
function mount(){
  const tools=document.querySelector(".nav-tools");
  if(!tools||tools.querySelector(".palette-controls"))return;
  const colorGroup=document.createElement("div");
  colorGroup.className="control-group";
  colorGroup.setAttribute("role","group");
  colorGroup.setAttribute("aria-label","ألوان الموقع");
  const colorLabel=document.createElement("span");
  colorLabel.className="control-label";colorLabel.textContent="COLOR";
  const colors=document.createElement("div");colors.className="palette-controls";
  palettes.forEach(([id,color])=>{
    const item=button("",id,"palette-choice");
    item.dataset.palette=id;item.style.setProperty("--swatch",color);
    item.addEventListener("click",()=>applyPalette(id,true));
    colors.append(item);
  });
  colorGroup.append(colorLabel,colors);

  const fontGroup=document.createElement("div");
  fontGroup.className="control-group";
  fontGroup.setAttribute("role","group");
  fontGroup.setAttribute("aria-label","نوع الخط");
  const fontLabel=document.createElement("span");
  fontLabel.className="control-label";fontLabel.textContent="FONT";
  const fontButtons=document.createElement("div");fontButtons.className="font-controls";
  fonts.forEach(([id,name,stack])=>{
    const item=button("Aa",name+" font","font-choice");
    item.dataset.fontChoice=id;item.style.fontFamily=stack;
    item.addEventListener("click",()=>applyFont(id,true));
    fontButtons.append(item);
  });
  fontGroup.append(fontLabel,fontButtons);
  tools.append(colorGroup,fontGroup);
  applyPalette(saved("olympiad-palette",palettes,"arctic"),false);
  applyFont(saved("olympiad-font",fonts,"arial"),false);
}
applyPalette(saved("olympiad-palette",palettes,"arctic"),false);
applyFont(saved("olympiad-font",fonts,"arial"),false);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});
else mount();
})();