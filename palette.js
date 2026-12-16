(() => {
"use strict";
const root=document.documentElement;
const colors=[
  {id:"arctic",value:"#1683ad",name:"Arctic"},
  {id:"emerald",value:"#218a62",name:"Emerald"},
  {id:"violet",value:"#7960b6",name:"Violet"},
  {id:"rose",value:"#b6537d",name:"Rose"},
  {id:"amber",value:"#a8761d",name:"Amber"},
  {id:"mono",value:"#68737b",name:"Monochrome"}
];
const fonts=[
  {id:"arial",name:"Arial",stack:"Arial,Tahoma,sans-serif"},
  {id:"tahoma",name:"Tahoma",stack:"Tahoma,Arial,sans-serif"},
  {id:"georgia",name:"Georgia",stack:'Georgia,"Times New Roman",Tahoma,serif'},
  {id:"verdana",name:"Verdana",stack:"Verdana,Tahoma,sans-serif"},
  {id:"trebuchet",name:"Trebuchet",stack:'"Trebuchet MS",Tahoma,sans-serif'},
  {id:"mono",name:"Monospace",stack:'"Courier New",monospace'}
];
function read(key,items,fallback){
  try{const value=localStorage.getItem(key);return items.some(item=>item.id===value)?value:fallback}
  catch(_){return fallback}
}
function setColor(id,persist){
  const item=colors.find(option=>option.id===id)||colors[0];
  root.dataset.palette=item.id;
  if(persist)try{localStorage.setItem("olympiad-palette",item.id)}catch(_){}
  const trigger=document.querySelector('[data-picker="color"] .picker-trigger');
  if(trigger){trigger.style.setProperty("--selected-color",item.value);trigger.title="Color: "+item.name;trigger.setAttribute("aria-label","Choose color. Current: "+item.name)}
  document.querySelectorAll("[data-color-option]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.colorOption===item.id)));
}
function setFont(id,persist){
  const item=fonts.find(option=>option.id===id)||fonts[0];
  root.dataset.font=item.id;
  if(persist)try{localStorage.setItem("olympiad-font",item.id)}catch(_){}
  const trigger=document.querySelector('[data-picker="font"] .picker-trigger');
  if(trigger){trigger.style.fontFamily=item.stack;trigger.title="Font: "+item.name;trigger.setAttribute("aria-label","Choose font. Current: "+item.name)}
  document.querySelectorAll("[data-font-option]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.fontOption===item.id)));
}
function makePicker(type,label,items){
  const wrapper=document.createElement("div");
  wrapper.className="picker-control";
  wrapper.dataset.picker=type;
  const trigger=document.createElement("button");
  trigger.type="button";trigger.className="picker-trigger "+type+"-trigger";
  trigger.setAttribute("aria-haspopup","true");
  trigger.setAttribute("aria-expanded","false");
  trigger.setAttribute("aria-label","Choose "+label.toLowerCase());
  if(type==="color"){
    const swatch=document.createElement("span");swatch.className="picker-current-swatch";swatch.setAttribute("aria-hidden","true");trigger.append(swatch);
  }else{
    trigger.textContent="Aa";
  }
  const panel=document.createElement("div");
  panel.className="picker-menu";
  panel.setAttribute("role","group");
  panel.setAttribute("aria-label",label+" options");
  items.forEach(item=>{
    const option=document.createElement("button");
    option.type="button";option.className="picker-option";
    option.title=item.name;option.setAttribute("aria-label",item.name);
    option.setAttribute("aria-pressed","false");
    if(type==="color"){
      option.dataset.colorOption=item.id;
      option.style.setProperty("--option-color",item.value);
    }else{
      option.dataset.fontOption=item.id;
      option.textContent="Aa";option.style.fontFamily=item.stack;
    }
    option.addEventListener("click",()=>{
      type==="color"?setColor(item.id,true):setFont(item.id,true);
      closeAll();
      trigger.focus();
    });
    panel.append(option);
  });
  trigger.addEventListener("click",()=>{
    const open=wrapper.dataset.open!=="true";
    closeAll();
    wrapper.dataset.open=String(open);
    trigger.setAttribute("aria-expanded",String(open));
  });
  wrapper.addEventListener("keydown",event=>{
    if(event.key==="Escape"){closeAll();trigger.focus()}
  });
  wrapper.append(trigger,panel);
  return wrapper;
}
function closeAll(){
  document.querySelectorAll(".picker-control[data-open='true']").forEach(wrapper=>{
    wrapper.dataset.open="false";
    wrapper.querySelector(".picker-trigger").setAttribute("aria-expanded","false");
  });
}
function mount(){
  const tools=document.querySelector(".nav-tools");
  if(!tools||tools.querySelector(".picker-control"))return;
  tools.setAttribute("aria-label","Appearance settings");
  const color=makePicker("color","Color",colors);
  const font=makePicker("font","Font",fonts);
  tools.append(color,font);
  setColor(read("olympiad-palette",colors,"arctic"),false);
  setFont(read("olympiad-font",fonts,"arial"),false);
  document.addEventListener("pointerdown",event=>{
    if(!event.target.closest(".picker-control"))closeAll();
  });
}
setColor(read("olympiad-palette",colors,"arctic"),false);
setFont(read("olympiad-font",fonts,"arial"),false);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});
else mount();
})();