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
  {id:"reem-kufi",name:"Reem Kufi",stack:'"Reem Kufi",Tahoma,Arial,sans-serif'},
  {id:"vazirmatn",name:"Vazirmatn",stack:'"Vazirmatn",Tahoma,Arial,sans-serif'},
  {id:"amiri",name:"Amiri",stack:'"Amiri",Tahoma,serif'}
];
const MIN_SIZE=13,MAX_SIZE=22,DEFAULT_SIZE=16;
function read(key,items,fallback){
  try{const value=localStorage.getItem(key);return items.some(item=>item.id===value)?value:fallback}
  catch(_){return fallback}
}
function readSize(){
  try{
    const value=Number(localStorage.getItem("olympiad-font-size"));
    return Number.isInteger(value)&&value>=MIN_SIZE&&value<=MAX_SIZE?value:DEFAULT_SIZE;
  }catch(_){return DEFAULT_SIZE}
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
  if(trigger){trigger.style.fontFamily=item.stack;trigger.textContent="م";trigger.title="Font: "+item.name;trigger.setAttribute("aria-label","Choose font. Current: "+item.name)}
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
    trigger.textContent="م";trigger.style.fontFamily=fonts[0].stack;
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
      option.textContent="م";option.style.fontFamily=item.stack;
    }
    option.addEventListener("click",()=>{
      type==="color"?setColor(item.id,true):setFont(item.id,true);
      closePickers();trigger.focus();
    });
    panel.append(option);
  });
  trigger.addEventListener("click",()=>{
    const open=wrapper.dataset.open!=="true";
    closePickers();
    wrapper.dataset.open=String(open);
    trigger.setAttribute("aria-expanded",String(open));
  });
  wrapper.addEventListener("keydown",event=>{
    if(event.key==="Escape"){closePickers();trigger.focus()}
  });
  wrapper.append(trigger,panel);
  return wrapper;
}
function closePickers(){
  document.querySelectorAll(".picker-control[data-open='true']").forEach(wrapper=>{
    wrapper.dataset.open="false";
    wrapper.querySelector(".picker-trigger").setAttribute("aria-expanded","false");
  });
}
function makeSizeControl(){
  const wrapper=document.createElement("label");
  wrapper.className="font-size-control";
  wrapper.htmlFor="site-font-size";
  const label=document.createElement("span");
  label.textContent="SIZE";
  const range=document.createElement("input");
  range.type="range";range.id="site-font-size";range.min=String(MIN_SIZE);
  range.max=String(MAX_SIZE);range.step="1";range.value=String(readSize());
  range.setAttribute("aria-label","Site font size");
  const output=document.createElement("output");
  output.htmlFor="site-font-size";
  output.className="font-size-value";
  function update(value,save){
    const size=Math.max(MIN_SIZE,Math.min(MAX_SIZE,Number(value)||DEFAULT_SIZE));
    root.style.setProperty("--site-font-size",size+"px");
    range.value=String(size);output.value=size+"px";output.textContent=size+"px";
    if(save)try{localStorage.setItem("olympiad-font-size",String(size))}catch(_){}
  }
  range.addEventListener("input",()=>update(range.value,true));
  update(readSize(),false);
  wrapper.append(label,range,output);
  return wrapper;
}
function mount(){
  const tools=document.querySelector(".nav-tools");
  if(!tools||tools.querySelector(".picker-control"))return;
  tools.setAttribute("aria-label","Appearance settings");
  tools.append(
    makePicker("color","Color",colors),
    makePicker("font","Font",fonts),
    makeSizeControl()
  );
  setColor(read("olympiad-palette",colors,"arctic"),false);
  setFont(read("olympiad-font",fonts,"reem-kufi"),false);
  document.addEventListener("pointerdown",event=>{
    if(!event.target.closest(".picker-control"))closePickers();
  });
}
setColor(read("olympiad-palette",colors,"arctic"),false);
setFont(read("olympiad-font",fonts,"reem-kufi"),false);
root.style.setProperty("--site-font-size",readSize()+"px");
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});
else mount();
})();