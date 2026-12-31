// ---------- Sistemas: PDFs e anotações ----------
DB.pdfs=DB.pdfs||[];DB.notas=DB.notas||[];
// nome do livro na anotação: permite reconhecer o PDF em outro aparelho
DB.notas.forEach(n=>{if(!n.livro)n.livro=DB.pdfs.find(p=>p.id===n.pdf)?.nome||""});
const PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
let sisAba="pdfs",leitor={id:null,doc:null,pag:1,zoom:1,vez:0},vigia=null;
const CORES=["#ffcc00","#5fd16a","#5cb8ff","#ff7ab8"];
function idb(modo,fn){return new Promise((ok,falha)=>{const r=indexedDB.open("forja",1);
r.onupgradeneeded=()=>r.result.createObjectStore("pdfs");r.onerror=()=>falha(r.error);
r.onsuccess=()=>{const t=r.result.transaction("pdfs",modo),q=fn(t.objectStore("pdfs"));t.oncomplete=()=>{r.result.close();ok(q.result)};t.onerror=t.onabort=()=>falha(t.error)}})}
function sistemas(){
const app=document.getElementById("app"),aberto=DB.pdfs.find(p=>p.id===leitor.id),rolagem=DB.modoPdf==="rolagem";
const aba=(k,t)=>`<button class="${sisAba===k?"on":""}" data-a="sis-aba" data-v="${k}">${t}</button>`;
const modo=(k,t)=>`<button class="${(k==="rolagem")===rolagem?"on":""}" data-a="sis-modo" data-v="${k}">${t}</button>`;
let h=`<header><h1 class="grow">Sistemas</h1><label class="btn">+ Enviar PDF<input type="file" id="pdf" accept="application/pdf,.pdf" hidden></label></header><div class="row tabs">${aba("pdfs","PDFs")}${aba("notas",`Anotações (${DB.notas.length})`)}</div>`;
if(sisAba==="notas")h+=DB.notas.map(n=>`<article class="card"><p class="trecho" style="border-color:${CORES[n.cor]||CORES[0]}">${esc(n.texto)}</p><div class="row"><span class="grow info">${esc(DB.pdfs.find(p=>p.id===n.pdf)?.nome||n.livro)}, página ${+n.pag}</span><button data-a="sis-ir" data-i="${esc(n.id)}">Ver no PDF</button><button data-a="sis-delnota" data-i="${esc(n.id)}">Excluir</button></div></article>`).join("")||`<p class="card vazio">Nenhuma anotação. Abra um PDF, selecione um trecho e escolha uma cor.</p>`;
else h+=(DB.pdfs.map(p=>`<div class="row"><button class="grow ${p.id===leitor.id&&!leitor.fechado?"on":""}" data-a="sis-abrir" data-i="${esc(p.id)}">📄 ${esc(p.nome)}${p.id===leitor.id&&!leitor.fechado?" (fechar)":" (abrir)"}</button><button data-a="sis-delpdf" data-i="${esc(p.id)}">Excluir</button></div>`).join("")||`<p class="card vazio">Nenhum PDF ainda. Use “+ Enviar PDF” para adicionar o livro de um sistema.</p>`)+(aberto&&leitor.doc&&!leitor.fechado?`<section class="card"><div class="row barra">${modo("pagina","Página por página")}${modo("rolagem","Rolagem contínua")}</div><div class="row barra"><button data-a="sis-pag" data-v="-1">Anterior</button><input class="num" id="npag" type="number" min="1" value="${leitor.pag}" aria-label="Página"><span>de ${leitor.doc.numPages}</span><button data-a="sis-pag" data-v="1">Próxima</button><button data-a="sis-zoom" data-v="-0.2" aria-label="Diminuir">−</button><button data-a="sis-zoom" data-v="0.2" aria-label="Aumentar">+</button></div><div class="rolo" id="rolo"></div></section>`:"");
vigia?.disconnect();esconder();app.innerHTML=h;
if(sisAba==="pdfs"&&aberto&&leitor.doc&&!leitor.fechado)montar();
}
async function montar(alvo){
const rolo=document.getElementById("rolo"),doc=leitor.doc;if(!rolo)return;
const vez=++leitor.vez,base1=(await doc.getPage(1)).getViewport({scale:1});if(vez!==leitor.vez)return;
const larg=rolo.clientWidth*leitor.zoom,rolagem=DB.modoPdf==="rolagem";
const nums=rolagem?Array.from({length:doc.numPages},(_,i)=>i+1):[leitor.pag];
rolo.replaceChildren(...nums.map(n=>{const f=document.createElement("div");f.className="pdfpage";f.dataset.p=n;f.style.width=larg+"px";f.style.height=larg*base1.height/base1.width+"px";return f}));
if(!rolagem)return desenhar(rolo.firstChild,larg);
irPara(leitor.pag,alvo);
vigia=new IntersectionObserver(es=>es.forEach(e=>{const f=e.target;
if(e.isIntersecting)desenhar(f,larg);
else if(!getSelection().containsNode(f,true)){f._v=(f._v||0)+1;f.replaceChildren();delete f.dataset.ok}}),{root:rolo,rootMargin:"900px 0px"});
[...rolo.children].forEach(f=>vigia.observe(f));
rolo.onscroll=()=>{esconder();const meio=rolo.scrollTop+rolo.clientHeight/3,f=[...rolo.children].find(f=>f.offsetTop+f.offsetHeight>meio);if(f){leitor.pag=+f.dataset.p;const c=document.getElementById("npag");if(c&&c!==document.activeElement)c.value=leitor.pag}};
}
function irPara(p,y=0){const rolo=document.getElementById("rolo"),f=rolo?.querySelector(`[data-p="${p}"]`);if(f)rolo.scrollTop=f.offsetTop+(y?y*f.offsetHeight-60:0)}
async function desenhar(f,larg){
if(f.dataset.ok)return;f.dataset.ok=1;const v=f._v=(f._v||0)+1;
try{
const page=await leitor.doc.getPage(+f.dataset.p),escala=larg/page.getViewport({scale:1}).width,vp=page.getViewport({scale:escala}),r=window.devicePixelRatio||1;
const canvas=document.createElement("canvas"),marcas=document.createElement("div"),texto=document.createElement("div");
canvas.width=vp.width*r;canvas.height=vp.height*r;canvas.style.width=vp.width+"px";canvas.style.height=vp.height+"px";
await page.render({canvasContext:canvas.getContext("2d"),viewport:vp,transform:[r,0,0,r,0,0]}).promise;if(v!==f._v)return;
f.style.height=vp.height+"px";f.style.setProperty("--scale-factor",escala);marcas.className="marcas";texto.className="textLayer";f.replaceChildren(canvas,marcas,texto);pintar(f);
await pdfjsLib.renderTextLayer({textContentSource:await page.getTextContent(),container:texto,viewport:vp}).promise;
const fim=document.createElement("div");fim.className="endOfContent";texto.append(fim);
}catch(e){if(v===f._v){delete f.dataset.ok;say("Não consegui mostrar a página "+f.dataset.p+".")}}
}
const notasDa=p=>DB.notas.filter(n=>n.pdf===leitor.id&&n.pag===p);
function pintar(f){
const m=f.querySelector(".marcas");if(!m)return;
m.innerHTML=notasDa(+f.dataset.p).flatMap(n=>n.caixas.map(c=>`<i style="left:${+c[0]*100}%;top:${+c[1]*100}%;width:${+c[2]*100}%;height:${+c[3]*100}%;background:${CORES[n.cor]||CORES[0]}"></i>`)).join("");
}
const repintar=()=>document.querySelectorAll(".pdfpage").forEach(pintar);
async function abrirPdf(id,pag=1,y=0){
if(!DB.pdfs.some(p=>p.id===id))return say(`O PDF “${DB.notas.find(n=>n.pdf===id)?.livro||"desta anotação"}” não está neste aparelho. Envie o mesmo arquivo em Sistemas para ver a marcação.`);
if(!window.pdfjsLib)return say("O leitor de PDF não carregou. Verifique sua internet e recarregue.");
try{
if(leitor.id!==id||!leitor.doc){
const blob=await idb("readonly",s=>s.get(id));if(!blob)throw 0;
pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+"pdf.worker.min.js";
const doc=await pdfjsLib.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false}).promise;
leitor.doc?.destroy();leitor.doc=doc;leitor.id=id;
}
leitor.pag=Math.max(1,Math.min(leitor.doc.numPages,pag));sisAba="pdfs";leitor.fechado=false;
if(pagina!=="sistemas")return;
sistemas();if(y&&DB.modoPdf==="rolagem")setTimeout(()=>irPara(leitor.pag,y),100);
}catch(e){say("Não consegui abrir o PDF. Ele pode estar protegido por senha ou corrompido.")}
}
// trechos selecionados, um por página, com palavras inteiras
function lerSelecao(){
const s=getSelection();if(!s.rangeCount||s.isCollapsed)return [];
const r=s.getRangeAt(0),res=[];
document.querySelectorAll(".pdfpage").forEach(f=>{
const camada=f.querySelector(".textLayer");if(!camada||!r.intersectsNode(camada))return;
const base=f.getBoundingClientRect(),linhas=[];let texto="",ant=null;
const w=document.createTreeWalker(camada,NodeFilter.SHOW_TEXT);let no;
while((no=w.nextNode())){
if(!r.intersectsNode(no))continue;
const t=no.textContent;let a=no===r.startContainer?r.startOffset:0,b=no===r.endContainer?r.endOffset:t.length;
if(a>=b)continue;
while(a>0&&/\S/.test(t[a-1])&&/\S/.test(t[a]))a--;
while(b<t.length&&/\S/.test(t[b])&&/\S/.test(t[b-1]))b++;
const p=document.createRange();p.setStart(no,a);p.setEnd(no,b);
const c=p.getBoundingClientRect();if(c.width<1||!t.slice(a,b).trim())continue;
const mesma=ant&&Math.abs((c.top+c.bottom)-(ant.top+ant.bottom))<c.height;
if(ant&&!mesma&&/\p{L}-$/u.test(texto))texto=texto.slice(0,-1);else if(ant&&!(mesma&&c.left-ant.right<c.height*.15))texto+=" ";
texto+=t.slice(a,b);ant=c;
const l=linhas.at(-1);
if(l&&mesma&&c.left-l.r<c.height*1.5&&c.right>l.l){l.l=Math.min(l.l,c.left);l.r=Math.max(l.r,c.right);l.t=Math.min(l.t,c.top);l.b=Math.max(l.b,c.bottom)}
else linhas.push({l:c.left,r:c.right,t:c.top,b:c.bottom});
}
texto=texto.replace(/\s+/g," ").trim();
if(texto)res.push({pag:+f.dataset.p,texto,caixas:linhas.map(l=>[(l.l-base.left)/base.width,(l.t-base.top)/base.height,(l.r-l.l)/base.width,(l.b-l.t)/base.height])});
});
return res;
}
const balao=document.createElement("div");balao.id="balao";balao.hidden=true;document.body.append(balao);
let pendente=[],espera;
function esconder(){balao.hidden=true}
function mostrarBalao(html,x,y){balao.innerHTML=html;balao.hidden=false;balao.style.left=Math.max(8,Math.min(innerWidth-balao.offsetWidth-8,x-balao.offsetWidth/2))+"px";balao.style.top=Math.min(innerHeight-balao.offsetHeight-8,y+10)+"px"}
let apertado=false;
function oferecer(){
clearTimeout(espera);espera=setTimeout(()=>{
if(apertado||pagina!=="sistemas")return;
const lidos=lerSelecao();if(!lidos.length){if(balao.querySelector("[data-a=sis-marcar]"))esconder();return}
pendente=lidos;const rs=getSelection().getRangeAt(0).getClientRects(),u=rs[rs.length-1];
mostrarBalao("Marcar "+CORES.map((c,i)=>`<button data-a="sis-marcar" data-v="${i}" style="background:${c}" aria-label="${["Amarelo","Verde","Azul","Rosa"][i]}"></button>`).join(""),u.right,u.bottom);
},200);
}
document.addEventListener("selectionchange",oferecer);
document.addEventListener("pointerdown",e=>{
if(e.target.closest("#balao"))return e.preventDefault();
esconder();
const camada=e.target.closest(".textLayer");if(!camada)return;
apertado=true;
const fim=camada.querySelector(".endOfContent"),c=camada.getBoundingClientRect();
if(fim&&e.pointerType==="mouse"){fim.style.top=(e.target===camada?0:Math.max(0,(e.clientY-c.top)/c.height*100))+"%";fim.classList.add("active")}
});
for(const ev of ["pointerup","pointercancel"])document.addEventListener(ev,e=>{
apertado=false;
document.querySelectorAll(".endOfContent").forEach(f=>{f.style.top="";f.classList.remove("active")});
if(e.target.closest("#balao"))return;
const f=e.target.closest(".pdfpage");
if(f&&getSelection().isCollapsed){
const b=f.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
const n=notasDa(+f.dataset.p).find(n=>n.caixas.some(c=>x>=c[0]&&x<=c[0]+c[2]&&y>=c[1]&&y<=c[1]+c[3]));
if(n)mostrarBalao(`<button data-a="sis-tirar" data-i="${esc(n.id)}">Excluir marcação</button>`,e.clientX,e.clientY);
}else oferecer();
});
async function sisClick(b){
const {a,i,v}=b.dataset;
if(a==="sis-aba"){sisAba=v;return sistemas()}
if(a==="sis-abrir"){if(leitor.id===i&&leitor.doc){leitor.fechado=!leitor.fechado;return sistemas()}leitor.fechado=false;return abrirPdf(i)}
if(a==="sis-ir"){const n=DB.notas.find(n=>n.id===i);return abrirPdf(n.pdf,n.pag,n.caixas[0]?.[1])}
if(a==="sis-modo"){DB.modoPdf=v;save();return sistemas()}
if(a==="sis-pag"){const p=Math.max(1,Math.min(leitor.doc.numPages,leitor.pag+ +v));leitor.pag=p;document.getElementById("npag").value=p;return DB.modoPdf==="rolagem"?irPara(p):montar()}
if(a==="sis-zoom"){leitor.zoom=Math.max(.6,Math.min(3,leitor.zoom+ +v));esconder();return montar()}
if(a==="sis-marcar"){
for(const t of pendente)DB.notas.push({id:uid(),pdf:leitor.id,livro:DB.pdfs.find(p=>p.id===leitor.id)?.nome||"",cor:+v,...t});
pendente=[];getSelection().removeAllRanges();esconder();save();repintar();
document.querySelector('[data-a=sis-aba][data-v=notas]').textContent=`Anotações (${DB.notas.length})`;return say("Trecho salvo em Anotações.")}
if(a==="sis-tirar"){DB.notas=DB.notas.filter(n=>n.id!==i);esconder();save();repintar();document.querySelector('[data-a=sis-aba][data-v=notas]').textContent=`Anotações (${DB.notas.length})`;return}
if(!b.dataset.ok){const n=a==="sis-delpdf"?DB.notas.filter(n=>n.pdf===i).length:0;b.dataset.ok=1;b.textContent=n?`Excluir com ${n} ${n===1?"anotação":"anotações"}?`:"Excluir mesmo?";return}
if(a==="sis-delnota")DB.notas=DB.notas.filter(n=>n.id!==i);
if(a==="sis-delpdf"){try{await idb("readwrite",s=>s.delete(i))}catch(e){return say("Não consegui excluir o PDF.")}
DB.pdfs=DB.pdfs.filter(p=>p.id!==i);DB.notas=DB.notas.filter(n=>n.pdf!==i);if(leitor.id===i){leitor.doc?.destroy();leitor.doc=null;leitor.id=null}}
save();sistemas();
}
document.addEventListener("change",async e=>{
const t=e.target;
if(t.id==="npag"){const p=Math.max(1,Math.min(leitor.doc.numPages,Math.round(+t.value)||1));leitor.pag=p;t.value=p;return DB.modoPdf==="rolagem"?irPara(p):montar()}
if(t.id!=="pdf"||!t.files[0])return;
const f=t.files[0],id=DB.notas.find(n=>n.livro===f.name&&!DB.pdfs.some(p=>p.id===n.pdf))?.pdf||uid();
if(!/\.pdf$/i.test(f.name)&&f.type!=="application/pdf")return say("Escolha um arquivo PDF.");
try{await idb("readwrite",s=>s.put(f,id))}catch(x){return say("Não há espaço ou permissão para guardar o PDF neste navegador.")}
DB.pdfs.push({id,nome:f.name});save();sisAba="pdfs";sistemas();abrirPdf(id);
});
