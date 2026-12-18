(() => {
"use strict";
const REPO="Mehocha333/olympiad-community";
const TREE_URL="https://api.github.com/repos/"+REPO+"/git/trees/main?recursive=1";
const library=document.getElementById("books-library");
const search=document.getElementById("book-search");
const results=document.getElementById("book-results");
const total=document.getElementById("book-count");
let groups=[];
function titleFrom(filename){
  return filename.replace(/\.pdf$/i,"").replace(/[_-]+/g," ").replace(/\s+/g," ").trim();
}
function createRow(file){
  const row=document.createElement("li");row.className="paper-file";
  const info=document.createElement("div");info.className="paper-file-info";
  const title=document.createElement("span");title.className="paper-file-title";title.textContent=file.name;info.append(title);
  if(file.subfolder){const meta=document.createElement("span");meta.className="paper-file-meta";meta.textContent=file.subfolder;info.append(meta)}
  const actions=document.createElement("div");actions.className="paper-file-actions";
  const open=document.createElement("a");open.href=file.viewerUrl;open.textContent="فتح";open.target="_blank";open.rel="noopener";
  const download=document.createElement("a");download.href=file.downloadUrl;download.textContent="تحميل ↓";download.className="paper-download";
  actions.append(open,download);row.append(info,actions);return row;
}
function render(){
  const term=search.value.trim().toLocaleLowerCase();
  library.replaceChildren();
  let visible=0;
  groups.forEach(group=>{
    const files=group.files.filter(file=>!term||(group.name+" "+file.name+" "+file.subfolder).toLocaleLowerCase().includes(term));
    if(!files.length)return;
    visible+=files.length;
    const details=document.createElement("details");details.className="paper-section";details.open=Boolean(term)||groups.length===1;
    const summary=document.createElement("summary");
    const heading=document.createElement("span");heading.className="paper-section-heading";
    const line=document.createElement("span");line.className="paper-section-title-line";
    const title=document.createElement("span");title.className="paper-section-title";title.textContent=group.name;
    line.append(title);heading.append(line);
    const subtitle=document.createElement("span");subtitle.className="paper-section-subtitle";subtitle.textContent="كتب PDF";
    heading.append(subtitle);
    const count=document.createElement("span");count.className="paper-count";count.textContent=files.length+" ملف";
    summary.append(heading,count);details.append(summary);
    const list=document.createElement("ul");list.className="paper-file-list";
    files.forEach(file=>list.append(createRow(file)));
    details.append(list);library.append(details);
  });
  results.textContent=term?"عدد النتائج: "+visible:"تُعرض الملفات الموجودة داخل مجلد books/ في المستودع.";
  if(!visible){const empty=document.createElement("p");empty.className="paper-no-results";empty.textContent=groups.length?"لا توجد كتب مطابقة للبحث.":"لا توجد كتب بعد. أضف ملفات PDF إلى مجلد books/ في المستودع.";library.append(empty)}
}
function build(entries){
  const map=new Map();
  entries.forEach(entry=>{
    if(entry.type!=="blob"||!/^books\/.+\.pdf$/i.test(entry.path))return;
    const parts=entry.path.split("/");
    const group=parts.length>2?parts[1]:"كتب";
    if(!map.has(group))map.set(group,[]);
    const relative=parts.slice(2);
    const encoded=parts.map(encodeURIComponent).join("/");
    map.get(group).push({
      name:titleFrom(parts[parts.length-1]),
      subfolder:relative.length>1?relative.slice(0,-1).join(" / "):"",
      viewerUrl:"pdf-viewer.html?file="+encodeURIComponent(entry.path),
      downloadUrl:"https://github.com/"+REPO+"/raw/refs/heads/main/"+encoded+"?download=1"
    });
  });
  groups=Array.from(map,([name,files])=>({name,files:files.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:"base"}))}))
    .sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:"base"}));
  total.textContent=groups.reduce((sum,group)=>sum+group.files.length,0);
  render();
}
async function load(){
  try{
    const response=await fetch(TREE_URL,{headers:{Accept:"application/vnd.github+json"}});
    if(!response.ok)throw new Error("GitHub returned "+response.status);
    const data=await response.json();
    if(data.truncated)throw new Error("GitHub returned an incomplete file list.");
    build(data.tree||[]);
  }catch(error){
    total.textContent="—";results.textContent="تعذر تحميل قائمة الكتب من GitHub.";
    library.replaceChildren();const message=document.createElement("p");
    message.className="paper-no-results";message.textContent="تحقق من اتصال الإنترنت وحاول تحديث الصفحة. "+error.message;library.append(message);
  }
}
search.addEventListener("input",render);
load();
})();