// Árvore de habilidades (skill tree) de fichas e modelos: ramos, efeitos e tela em S.skt
// Ramo: {id,n,t,ic,cor,custo,x,y,req:[ids],um,ef:[efeitos],on,ap:[efeitos aplicados],pago}
// Efeito: {tp,alvo,v,n,t}. Ao desbloquear, muda a ficha e guarda em "ap" o que conseguiu aplicar; ao bloquear, desfaz só isso
const EFEITOS={
attr:["Atributos","Aumentar atributo"],skill:["Perícias","Bônus em perícia"],skd:["Perícias","Dados extras em perícia"],
bar:["Barras e escudos","Aumentar máximo de barra"],def:["Barras e escudos","Aumentar defesa"],temp:["Barras e escudos","Vida temporária"],nbar:["Barras e escudos","Criar barra ou escudo"],
hab:["Habilidades e passivas","Dar habilidade"],pas:["Habilidades e passivas","Dar passiva"],
arma:["Armas","Dar arma"],dano:["Armas","Bônus de dano"]};
const GRUPOS=[...new Set(Object.values(EFEITOS).map(e=>e[0]))];
const SIMBOLOS=["✨","⚔️","🗡️","🏹","🛡️","🔥","❄️","⚡","💧","🌿","🌑","☀️","💀","❤️","🩸","👁️","🧠","💪","🏃","🎯","📖","🔮","🎭","🐺","🐉","👑","🔨","🧪","🎵","🌀"];
const LIMITE_NOS=600;
const ar=()=>S.skt||(S.skt=limpaArvore());
const noDe=id=>ar().nos.find(n=>n.id===id);
const limpaEfeitos=l=>{const n0=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||0));
return (Array.isArray(l)?l.slice(0,30):[]).filter(e=>Object.hasOwn(EFEITOS,String(e?.tp))).map(e=>({tp:String(e.tp),alvo:txt(e.alvo),v:n0(2*e.v,-19998,19998)/2,n:txt(e.n,130),t:txt(e.t,5000),...(e.op===true&&{op:true}),...(e.tr===true&&{tr:true}),...(e.ni&&{ni:n0(e.ni,1,20)}),...(Number.isFinite(e.dv)&&{dv:n0(e.dv,-9999,9999)})}))};
// vivo=true mantém o que já foi desbloqueado (importar uma ficha inteira)
function limpaArvore(o,vivo=false){
if(!o||typeof o!=="object")o={};
const n0=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||0)),ids=new Map(),usados=new Set(),dds=new Set();let ini=false;
const efs=limpaEfeitos;
const escolha=e=>({k:txt(e.k),n:txt(e.n,130),x:(Array.isArray(e.x)?e.x.slice(0,40):[]).map(s=>txt(s)),tx:txt(e.tx),tr:txt(e.tr),...(e.novo===true&&{novo:true})});
const nos=(Array.isArray(o.nos)?o.nos.slice(0,LIMITE_NOS):[]).filter(n=>n&&typeof n==="object").map(n=>{
let id=/^n[a-z0-9]{1,30}$/.test(n.id)?n.id:"n"+uid();if(usados.has(id))id="n"+uid();usados.add(id);if(!ids.has(n.id))ids.set(n.id,id);
const dd=Object.hasOwn(NOS_DD,String(n.dd))&&!dds.has(n.dd)&&String(n.dd),ed=dd&&vivo&&n.on===true&&limpaEd(n.ed);if(dd)dds.add(dd);if(ed?.ini){if(ini||NOS_DD[dd].l!==1)delete ed.ini;else ini=true}
return {id,n:txt(n.n,60),t:txt(n.t,5000),ic:SIMBOLOS.includes(n.ic)?n.ic:"✨",cor:/^#[0-9a-f]{6}$/i.test(n.cor)?n.cor:"#8e7be0",custo:n0(n.custo,0,999),x:n0(n.x,-20000,20000),y:n0(n.y,-20000,20000),req:Array.isArray(n.req)?n.req:[],um:!!n.um,ef:efs(n.ef).filter(e=>!e.op||(vivo&&n.on===true)),...(Object.hasOwn(NOS_OP,String(n.op))&&{op:String(n.op)}),...(dd&&{dd}),...(vivo&&n.on===true&&{...(n.es&&typeof n.es==="object"&&{es:escolha(n.es)}),...(ed&&{ed}),on:true,ap:efs(n.ap),pago:n0(n.pago,0,999)})}});
for(const n of nos)n.req=[...new Set(n.req.map(r=>ids.get(r)))].filter(r=>r&&r!==n.id);
return {pts:n0(o.pts,0,9999),reta:!!o.reta,limpo:!!o.limpo,nos};
}

// ---------- Efeitos ----------
const alvos=tp=>({attr:S.attrs,skill:S.skills,skd:S.skills,bar:S.bars.filter(b=>!b.lme),def:S.defs,dano:[...S.armas,...(ehObl()?S.itens:[])]})[tp]?.map(x=>x.n);
const sinal=v=>(v>0?"+":"")+v;
function textoEfeito(e){
return {attr:`${sinal(e.v)} em ${e.alvo}`,skill:`${sinal(e.v)} de bônus em ${e.alvo}`,skd:`${sinal(e.v)} dado(s) em ${e.alvo}`,bar:`${sinal(e.v)} no máximo de ${e.alvo}`,def:`${sinal(e.v)} em ${e.alvo}`,temp:`${sinal(e.v)} de ${e.n||"Vida temporária"}`,nbar:`Nova barra: ${e.n} (${e.v})`,hab:`Habilidade: ${e.n}`,pas:`Passiva: ${e.n}`,arma:`Arma: ${e.n}${e.t?` (${e.t})`:""}`,dano:`${sinal(e.v)} de dano ${e.alvo?"com "+e.alvo:"com todas as armas"}`}[e.tp];
}
// soma v no alvo e devolve o efeito como foi aplicado, ou null se o alvo não existe mais
function somar(e,v){
const acha=l=>l.find(x=>x.n===e.alvo);
if(e.tp==="attr"){const o=acha(S.attrs);if(!o)return null;o.v=(+o.v||0)+v}
if(e.tp==="skill"||e.tp==="skd"){const o=acha(S.skills),k=e.tp==="skd"?"d":"b";if(!o)return null;o[k]=(+o[k]||0)+v}
if(e.tp==="bar"){const r=acha(S.bars);if(!r)return null;
// o máximo desta barra vem de um Aspecto: o bônus vai para ele
if(r.asp&&S.defs.some(d=>d.n===r.asp))return somar({...e,tp:"def",alvo:r.asp},v);
const m=r.m,at=r.v;r.m=Math.max(0,(+m||0)+v);r.v=v>0&&!r.pe?r.v+v:Math.min(r.v,r.m);
return {...e,v:r.m-m,dv:r.v-at}}
if(e.tp==="def"){const d=acha(S.defs);if(!d)return null;const k=Array.isArray(d.de)?"b":"v";d[k]=(+d[k]||0)+v}
return {...e};
}
function ligarEfeitos(n){
n.ap=[];
for(const e of n.ef){
let feito={...e};const no=n.id;
if(e.tp==="nbar"||e.tp==="temp")S.bars.push({n:e.n||(e.tp==="temp"?"Vida temporária":n.n),v:e.v,m:e.v,c:n.cor,no});
else if(e.tp==="hab"||(e.tp==="pas"&&ehObl()))S.habs.push({n:e.n||n.n,t:e.t,no});
else if(e.tp==="pas")S.passivas.push({n:e.n||n.n,t:e.t,no});
else if(e.tp==="arma"){if(ehObl())S.itens.push({...equip(e.n||n.n),dano:e.t,no});else S.armas.push({n:e.n||n.n,dano:e.t,t:"",no})}
else if(e.tp==="dano"){if(e.alvo&&!alvos("dano").includes(e.alvo))feito=null}
else{feito=somar(e,e.v);if(feito&&no[0]!=="k")delete feito.dv}
if(feito)n.ap.push(feito);
}
}
function desligarEfeitos(n){
S.passivas.filter(x=>x.no===n.id).forEach(desligarAtivo);
for(const e of [...(n.ap||[])].reverse())if(["attr","skill","skd","bar","def"].includes(e.tp)){
const r=e.tp==="bar"&&e.dv!==undefined&&S.bars.find(b=>b.n===e.alvo);
// ligar e desligar não cura: tira só a vida que o bônus deu, sem derrubar quem ainda estava de pé
if(r&&!r.asp){r.m=Math.max(0,r.m-e.v);const v=r.v-e.dv;r.v=Math.min(r.m,e.dv>0&&!r.pe?Math.max(Math.min(r.v,1),v):v)}
else somar(e,-e.v)}
for(const l of ["bars","habs","passivas","armas","itens"])S[l]=S[l].filter(x=>x.no!==n.id);
n.ap=[];
}
// refaz os efeitos sem perder custo, bônus e chave que o usuário pôs nas habilidades do ramo
function religar(n,muda=()=>{}){
const itens=()=>[...S.habs,...S.passivas].filter(x=>x.no===n.id),antes=itens().map(x=>({...x}));
desligarEfeitos(n);muda();ligarEfeitos(n);
for(const x of itens()){const i=antes.findIndex(a=>a.n===x.n);if(i<0)continue;const [a]=antes.splice(i,1);if(a.cu)x.cu=a.cu;if(a.ef)x.ef=a.ef;if(a.on)ligarAtivo("passivas",x)}
}
const bonusDano=arma=>S.criatura?0:[...(S.skt?.nos||[]).filter(n=>n.on).flatMap(n=>n.ap||[]),...efAtivos()].filter(e=>e.tp==="dano"&&(!e.alvo||e.alvo===arma)).reduce((t,e)=>t+e.v,0);
// renomear um atributo, perícia, barra, defesa ou arma na ficha mantém os efeitos ligados
function renomeouNaArvore(lista,velho,novo){
renomeouDD(lista,velho,novo);
const tps={attrs:["attr"],skills:["skill","skd"],bars:["bar"],defs:["def"],armas:["dano"],itens:["dano"]}[lista];
if(!tps||!velho)return;
for(const n of [...(S.skt?.nos||[]),...S.transf,...S.passivas])for(const e of [...(n.ef||[]),...(n.ap||[])])if(tps.includes(e.tp)&&e.alvo===velho)e.alvo=novo;
if(lista==="bars")for(const h of S.habs)if(h.cu?.b===velho)h.cu.b=novo;
}

// ---------- Regras da árvore ----------
const liberado=n=>n.dd?!motivosDD(n).length:n.op?!motivos(n).length:reqOk(n);
const estadoNo=n=>n.on?"on":liberado(n)?"livre":"preso";
const NOME_ESTADO={on:"Desbloqueado",livre:"Disponível",preso:"Bloqueado"};
function dependentes(id,vistos=new Set()){for(const n of ar().nos)if(n.req.includes(id)&&!vistos.has(n.id)){vistos.add(n.id);dependentes(n.id,vistos)}return vistos}
// quem deixaria de cumprir o requisito se este ramo fosse bloqueado
function presosPor(n){n.on=false;const l=ar().nos.filter(m=>m.on&&m.req.includes(n.id)&&!reqOk(m));n.on=true;return l}
let histArv=[],histDono=null;
const fotoArv=()=>JSON.stringify({...S,foto:""});
function mudarArvore(fn){
if(histDono!==S.id){histArv=[];histDono=S.id}
const antes=fotoArv();fn();recalcular();calcularDD();save();
histArv.push({antes,depois:fotoArv()});if(histArv.length>20)histArv.shift();
telaArvore();
}
const podeDesfazer=()=>histDono===S.id&&histArv.length>0;
function desfazerArvore(){
const h=histArv.pop();if(!h)return;
if(h.depois!==fotoArv()){histArv=[];telaArvore();return say("A ficha mudou depois disso, então não dá mais para desfazer.")}
const foto=S.foto;trocar(S,JSON.parse(h.antes));S.foto=foto;save();telaArvore();
}

// ---------- Tela ----------
let vis={x:0,y:0,k:1,id:null},editando=false,buscaArv="",filtroArv="";
const ceu=(()=>{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;let h="";
for(let i=0;i<170;i++)h+=`<circle cx="${(r()*100).toFixed(2)}%" cy="${(r()*100).toFixed(2)}%" r="${(r()*1.1+.4).toFixed(1)}" opacity="${(r()*.5+.2).toFixed(2)}"/>`;
return `<g class="ceu" fill="#cfd3ff" aria-hidden="true">${h}</g>`})();
function abrirArvore(){pagina="arvore";editando=!ar().nos.length;buscaArv=filtroArv="";vis.id=null;mostrar()}
function telaArvore(){
const o=ar(),nos=o.nos,on=nos.filter(n=>n.on).length,mod=ehModelo(),opa=temOP(),dda=!opa&&temDD(),cl=opa&&classeOP(),tri=cl&&noTrilha(cl)?.es?.tr,pontos=!(opa||dda)||o.pts>0||nos.some(n=>!n.op&&!n.dd&&n.custo);
document.getElementById("app").innerHTML=`<div class="arv" style="--ac:${esc(S.cor)}">
<svg id="arv" role="group" aria-label="Árvore de habilidades">${o.limpo?"":ceu}<g id="mundo"></g></svg>
<div class="arv-topo"><button data-a="t-voltar">← Voltar</button>${bt("t-desfazer","↶ Desfazer")}<span class="grow"></span>${`<button data-a="t-visual" title="Aparência" aria-label="Aparência">🎨 <span class="tx">Aparência</span></button>`}${`<button data-a="t-reparar" title="Reparar vínculos" aria-label="Reparar vínculos">🔗 <span class="tx">Reparar vínculos</span></button>`}<button data-a="t-editar" class="${editando?"on":""}" aria-pressed="${editando}">✏️ Editar</button>${`<button data-a="t-ajuda" title="Ajuda" aria-label="Ajuda">ⓘ <span class="tx">Ajuda</span></button>`}</div>
<div class="arv-info"><small>ÁRVORE DE HABILIDADES</small><h1>${esc((mod?S.modelo:S.nome)||"Sem nome")}</h1><p>${dda&&!mod?infoDD():dda?"Roda de classes":opa?[rotuloNex(nexAtual()),cl?CLASSES_OP[cl].n:"Sem classe",...(tri?[esc(tri)]:[])].join(" · "):`${on} / ${nos.length} ramos desbloqueados`} · Modo de ${editando?"edição":"exploração"}</p>
<div class="row"><input id="ta" placeholder="Buscar ramos..." aria-label="Buscar ramos" value="${esc(buscaArv)}"><select id="tf" aria-label="Filtrar por efeito"><option value="">Todos os efeitos</option>${GRUPOS.map(g=>`<option ${g===filtroArv?"selected":""}>${g}</option>`).join("")}</select></div>${editando?bt("t-novo","+ Criar novo ramo","","on"):""}</div>
${nos.length?"":`<p class="arv-vazia">Esta árvore ainda não tem ramos</p>`}${fichaOP()&&!opa&&editando?`<p class="arv-op">${bt("t-op-usar","Usar a árvore de Ordem Paranormal")}</p>`:fichaDD()&&!dda&&editando?`<p class="arv-op">${bt("t-dd-usar","Usar a roda de classes de D&D 5.5")}</p>`:""}
<div class="arv-pe"><span>✓ Desbloqueado</span><span>◇ Disponível</span><span>🔒 Bloqueado</span><small>${editando?"Arraste um ramo para mover · Clique para editar":"Arraste para explorar · Use a roda ou dois dedos para aproximar"}</small></div>
<div class="arv-caixas">${dda&&!mod?`<div class="arv-pontos"><small>NÍVEL</small><button data-a="t-nex" data-n="-1" aria-label="Diminuir nível">−</button><strong>${nivelFicha()}</strong><button data-a="t-nex" data-n="1" aria-label="Aumentar nível">+</button></div>`:""}${opa&&!mod?`<div class="arv-pontos"><small>${porNivel()?"NÍVEL":"NEX"}</small><button data-a="t-nex" data-n="-1" aria-label="Diminuir NEX">−</button><strong>${porNivel()?nivelOP(nexAtual()):nexAtual()+"%"}</strong><button data-a="t-nex" data-n="1" aria-label="Aumentar NEX">+</button></div>`:""}${pontos?`<div class="arv-pontos"><small>PONTOS</small><button data-a="t-pontos" data-n="-1" aria-label="Tirar ponto">−</button><strong>${o.pts}</strong><button data-a="t-pontos" data-n="1" aria-label="Dar ponto">+</button></div>`:""}</div>
<div class="arv-zoom"><button data-a="t-zoom" data-n="1.25" aria-label="Aproximar">+</button><button data-a="t-zoom" data-n="0.8" aria-label="Afastar">−</button><button data-a="t-caber" aria-label="Mostrar tudo">⤢</button></div></div>`;
document.querySelector('[data-a="t-desfazer"]').disabled=!podeDesfazer();
pintarArvore();
if(vis.id!==S.id){vis.id=S.id;opa?focarOP():dda?focarDD():caberArvore()}else moverMundo();
}
const linhas2=t=>{const l=[""];for(const p of (t||"Sem nome").split(/\s+/)){if((l.at(-1)+" "+p).trim().length>16&&l.at(-1)){if(l.length===2){l[1]=l[1].slice(0,15)+"…";break}l.push(p)}else l[l.length-1]=(l.at(-1)+" "+p).trim()}return l.map(x=>x.length>17?x.slice(0,16)+"…":x)};
function pintarArvore(){
const m=document.getElementById("mundo");if(!m)return;
const o=ar(),q=buscaArv.trim().toLowerCase(),cl=temOP()&&classeOP();
const bate=n=>(!q||(n.n+" "+n.t+(n.dd?" "+buscaDD(n):n.op?" "+nomeNo(n)+" "+rotuloNo(inf(n)):"")).toLowerCase().includes(q))&&(!filtroArv||n.ef.some(e=>EFEITOS[e.tp][0]===filtroArv));
const linhas=o.nos.flatMap(n=>n.req.map(noDe).filter(Boolean).map(p=>{const my=(p.y+n.y)/2;return `<path class="${p.on&&n.on?"on":p.on?"livre":""}" ${n.um?'stroke-dasharray="7 6"':""} d="M${p.x} ${p.y}${o.reta||(n.dd&&p.dd)?`L${n.x} ${n.y}`:`C${p.x} ${my} ${n.x} ${my} ${n.x} ${n.y}`}"/>`})).join("");
m.innerHTML=`${temDD()?centroDD():""}<g class="lig">${linhas}</g>`+o.nos.map(n=>{const e=estadoNo(n),dd=n.dd&&infD(n),d=!dd&&n.op&&inf(n),nome=nomeNo(n),forma=c=>d?`<path class="${c}" d="M0-37 32-18.5V18.5L0 37-32 18.5V-18.5Z"/>`:`<circle class="${c}" r="34"/>`,rt=dd?rotuloDD(n):d?rotuloNo(d):"",rot=[...(rt&&rt!==nome?[rt]:[]),...linhas2(nome)];return `<g class="no ${e}${d||dd?" op":""}${dd?.l>1&&!noDD(dd.c+1)?.on?" longe":""}${d&&cl&&d.c!==cl&&!n.on?" longe":""}${bate(n)?"":" fora"}" data-no="${n.id}" transform="translate(${n.x} ${n.y})" style="--no:${esc(n.cor)}" tabindex="0" role="button" aria-label="${esc((rt?rt+", ":"")+(nome||"Sem nome"))}: ${NOME_ESTADO[e]}${d||dd?"":`, custa ${n.custo}`}"><title>${esc(nome)}</title>${forma("base")}${forma("aro")}<text class="ic" y="9">${n.ic}</text><g transform="translate(25 -25)"><circle class="selo" r="12"/><text class="st" y="5">${e==="on"?"✓":e==="preso"?"🔒":d?"◇":dd?"+":n.custo}</text></g>${rot.map((l,i)=>`<text class="nome" y="${54+i*17}">${esc(l)}</text>`).join("")}</g>`}).join("");
}
function moverMundo(){document.getElementById("mundo")?.setAttribute("transform",`translate(${vis.x} ${vis.y}) scale(${vis.k})`)}
function caberArvore(){
const s=document.getElementById("arv"),W=s.clientWidth,H=s.clientHeight,l=ar().nos;
if(!l.length){Object.assign(vis,{x:W/2,y:H/2,k:1});return moverMundo()}
const xs=l.map(n=>n.x),ys=l.map(n=>n.y),mg=temDD()?320:0,x0=Math.min(...xs)-80-mg,x1=Math.max(...xs)+80+mg,y0=Math.min(...ys)-60-mg,y1=Math.max(...ys)+95+mg,topo=W<700?235:80,pe=W<700?130:90;
const k=Math.max(.08,Math.min(1.2,W/(x1-x0),Math.max(150,H-topo-pe)/(y1-y0)));
Object.assign(vis,{k,x:W/2-(x0+x1)/2*k,y:topo+(H-topo-pe)/2-(y0+y1)/2*k});moverMundo();
}
function zoomArvore(f,px,py){
const s=document.getElementById("arv"),k=Math.max(.08,Math.min(2.5,vis.k*f));px??=s.clientWidth/2;py??=s.clientHeight/2;
vis.x=px-(px-vis.x)*k/vis.k;vis.y=py-(py-vis.y)*k/vis.k;vis.k=k;moverMundo();
}
// arrastar o fundo, arrastar ramo (só na edição), pinça e toque
const dedos=new Map();let gesto=null;
document.addEventListener("pointerdown",e=>{
const s=e.target.closest?.("#arv");if(!s||e.button)return;
dedos.set(e.pointerId,[e.clientX,e.clientY]);try{s.setPointerCapture(e.pointerId)}catch(x){}
if(dedos.size===1){const id=e.target.closest(".no")?.dataset.no,n=id&&noDe(id);gesto={id,sx:e.clientX,sy:e.clientY,vx:vis.x,vy:vis.y,nx:n?.x,ny:n?.y,andou:false}}
else if(gesto)gesto.andou=gesto.pinca=true;
});
document.addEventListener("pointermove",e=>{
if(!dedos.has(e.pointerId)||!gesto)return;
if(!document.getElementById("arv")){dedos.clear();gesto=null;return}
const antes=[...dedos.values()];dedos.set(e.pointerId,[e.clientX,e.clientY]);
if(dedos.size===2){const [a,b]=antes,[c,d]=[...dedos.values()],dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])||1;
vis.x+=(c[0]+d[0]-a[0]-b[0])/2;vis.y+=(c[1]+d[1]-a[1]-b[1])/2;return zoomArvore(dist(c,d)/dist(a,b),(c[0]+d[0])/2,(c[1]+d[1])/2)}
if(gesto.pinca)return;
const dx=e.clientX-gesto.sx,dy=e.clientY-gesto.sy;if(!gesto.andou&&Math.hypot(dx,dy)<6)return;gesto.andou=true;
const n=editando&&gesto.id&&noDe(gesto.id);
if(n){n.x=Math.round(gesto.nx+dx/vis.k);n.y=Math.round(gesto.ny+dy/vis.k);pintarArvore()}
else{vis.x=gesto.vx+dx;vis.y=gesto.vy+dy;moverMundo()}
});
function soltarDedo(e){
if(!dedos.delete(e.pointerId)||dedos.size||!gesto)return;
const g=gesto,n=g.id&&noDe(g.id);gesto=null;if(!n)return;
if(!g.andou)return e.type==="pointerup"&&abrirNo(n);
if(editando&&(n.x!==g.nx||n.y!==g.ny)){const {x,y}=n;n.x=g.nx;n.y=g.ny;if(g.pinca)return pintarArvore();mudarArvore(()=>{n.x=x;n.y=y})}
}
document.addEventListener("pointerup",soltarDedo);document.addEventListener("pointercancel",soltarDedo);
document.addEventListener("wheel",e=>{if(e.target.closest?.("#arv")){e.preventDefault();zoomArvore(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY)}},{passive:false});
document.addEventListener("keydown",e=>{const id=e.target.dataset?.no;if(id&&(e.key==="Enter"||e.key===" ")){e.preventDefault();abrirNo(noDe(id))}});

// ---------- Janelas ----------
const listaEf=n=>n.ef.length?`<ul>${n.ef.map(e=>`<li>${esc(textoEfeito(e))}</li>`).join("")}</ul>`:`<p class="dica">Sem efeito automático.</p>`;
function abrirNo(n){
if(editando)return editarNo(n);
if(n.dd)return abrirDD(n);
if(n.op)return abrirOP(n);
const e=estadoNo(n),falta=n.custo-ar().pts,mod=ehModelo();
modal(`<div class="ramo"><h2>${n.ic} ${esc(n.n||"Sem nome")}</h2><p>${NOME_ESTADO[e]} · Custa ${n.custo} ponto${n.custo===1?"":"s"}</p>${n.t?`<p class="texto">${esc(n.t)}</p>`:""}<h3>Efeitos</h3>${listaEf(n)}${n.req.length?`<h3>Precisa de ${n.um?"um destes":"todos"}</h3><ul>${n.req.map(noDe).filter(Boolean).map(p=>`<li>${p.on?"✓":"🔒"} ${esc(p.n||"Sem nome")}</li>`).join("")}</ul>`:""}
${mod?`<p class="dica">Em um modelo os ramos ficam bloqueados. Desbloqueie na ficha criada com ele.</p>`:n.on?bt("t-bloquear",`Bloquear e devolver ${n.pago||0} ponto${n.pago===1?"":"s"}`,n.id,"on"):e==="preso"?`<p class="alerta">Desbloqueie antes os ramos acima.</p>`:falta>0?`<p class="alerta">Falta${falta>1?"m":""} ${falta} ponto${falta>1?"s":""}.</p>`:bt("t-desbloquear",`Desbloquear por ${n.custo} ponto${n.custo===1?"":"s"}`,n.id,"on")}</div>`);
}
let rasc=null;
function editarNo(n,pai){
rasc=n?structuredClone(n):{id:null,n:"",t:"",ic:"✨",cor:pai?.cor||"#8e7be0",custo:1,req:pai?[pai.id]:[],um:false,ef:[]};
const proibidos=n?dependentes(n.id):new Set(),pais=ar().nos.filter(p=>p.id!==rasc.id&&!proibidos.has(p.id));
modal(`<div class="ramo"><h2>${n?"Editar ramo":"Criar novo ramo"}</h2><p>Nome<input class="largo" id="rn" maxlength="60" value="${esc(rasc.n)}" placeholder="Nome da habilidade"></p>
<div class="row"><label>Símbolo <select id="ri">${SIMBOLOS.map(s=>`<option ${s===rasc.ic?"selected":""}>${s}</option>`).join("")}</select></label><label>Cor <input type="color" id="rc" value="${esc(rasc.cor)}"></label><label>Custo em pontos <input class="num" type="number" id="rp" min="0" max="999" value="${rasc.custo}"></label></div>
<p>Descrição<textarea id="rt" maxlength="5000" placeholder="O que esta habilidade faz">${esc(rasc.t)}</textarea></p>
${pais.length?`<h3>Vem depois de</h3><div class="pais">${pais.map(p=>`<label><input type="checkbox" value="${p.id}" ${rasc.req.includes(p.id)?"checked":""}> ${p.ic} ${esc(p.n||"Sem nome")}</label>`).join("")}</div><label>Precisa de <select id="rm"><option value="">todos os marcados</option><option value="1" ${rasc.um?"selected":""}>qualquer um dos marcados</option></select></label>`:""}
<h3>O que muda na ficha</h3><div id="ref"></div><p>${bt("t-ef-mais","+ Efeito")}</p>
<div class="row">${bt("t-salvar",n?"Salvar ramo":"Criar ramo","","on")}${n?bt("t-novo","+ Ramo a partir deste",n.id)+bt("t-apagar","Excluir",n.id):""}</div></div>`);
pintarEf();if(!n)document.getElementById("rn").focus();
}
function pintarEf(){
document.getElementById("ref").innerHTML=rasc.ef.map((e,i)=>{
const l=alvos(e.tp),op=l&&[...new Set([...l,...(e.alvo&&!l.includes(e.alvo)?[e.alvo]:[])])],c=(k,h)=>h.replace("§",`data-r="${i}.${k}"`);
return `<div class="efeito"><div class="row">${c("tp",`<select class="grow" § aria-label="Tipo de efeito">${GRUPOS.filter(g=>!rasc.so||rasc.so.some(k=>EFEITOS[k][0]===g)).map(g=>`<optgroup label="${g}">${Object.entries(EFEITOS).filter(([k,x])=>x[0]===g&&(!rasc.so||rasc.so.includes(k))&&!(k==="skd"&&ehObl()&&e.tp!=="skd")).map(([k,x])=>`<option value="${k}" ${k===e.tp?"selected":""}>${x[1]}</option>`).join("")}</optgroup>`).join("")}</select>`)}${bt("t-ef-menos","✕",i)}</div><div class="row">`+
(op?c("alvo",`<select class="grow" § aria-label="Alvo">${e.tp==="dano"?`<option value="">Todas as armas</option>`:""}${op.map(x=>`<option value="${esc(x)}" ${x===e.alvo?"selected":""}>${esc(x)}${l.includes(x)?"":" (não existe na ficha)"}</option>`).join("")}</select>`):c("n",`<input class="grow" § maxlength="60" value="${esc(e.n)}" placeholder="Nome" aria-label="Nome">`))+
(op||["nbar","temp"].includes(e.tp)?c("v",`<input class="num" type="number" § value="${e.v}" aria-label="Valor">`):e.tp==="arma"?c("t",`<input class="num" § maxlength="30" value="${esc(e.t)}" placeholder="1d6" aria-label="Dano">`):"")+`</div>${["hab","pas"].includes(e.tp)?c("t",`<textarea § placeholder="Descrição" aria-label="Descrição">${esc(e.t)}</textarea>`):""}</div>`}).join("")||`<p class="dica">${rasc.so?"Nenhum bônus ainda.":"Nenhum efeito. O ramo serve só como texto ou passagem."}</p>`;
}
function tipoEf(e,tp){const l=alvos(tp);Object.assign(e,{tp,alvo:tp==="dano"?"":l?.[0]||"",n:tp==="temp"?"Vida temporária":"",t:"",v:tp==="nbar"||tp==="temp"?10:1})}
document.addEventListener("input",e=>{
const t=e.target;
if(t.id==="ta"){buscaArv=t.value;return pintarArvore()}
if(t.id==="tf"){filtroArv=t.value;return pintarArvore()}
if(!t.dataset.r||!rasc)return;
const [i,k]=t.dataset.r.split("."),f=rasc.ef[i];
if(k==="tp"){tipoEf(f,t.value);return pintarEf()}
f[k]=k==="v"?Math.round(+t.value)||0:t.value;
});
function lugarNovo(req){
const o=ar(),pais=req.map(noDe).filter(Boolean),s=document.getElementById("arv");
let x=pais.length?Math.round(pais.reduce((t,p)=>t+p.x,0)/pais.length):Math.round((s.clientWidth/2-vis.x)/vis.k),y=pais.length?Math.max(...pais.map(p=>p.y))+150:Math.round((s.clientHeight/2-vis.y)/vis.k);
const x0=x;for(let i=1;i<600&&o.nos.some(n=>Math.abs(n.x-x)<120&&Math.abs(n.y-y)<110);i++)x=x0+(i%2?1:-1)*Math.ceil(i/2)*140;
return {x,y};
}
function salvarNo(){
const v=id=>document.getElementById(id),nome=v("rn").value.trim();
if(!nome){v("rn").focus();return say("Dê um nome ao ramo.")}
const velho=rasc.id&&noDe(rasc.id);if(rasc.id&&!velho){janela.close();return say("Este ramo não existe mais.")}
const req=[...janela.querySelectorAll(".pais input:checked")].map(c=>c.value).filter(noDe);
const dados={n:nome,t:v("rt").value,ic:v("ri").value,cor:v("rc").value,custo:preso(v("rp").value,0,999),req,um:!!v("rm")?.value,ef:rasc.ef};
if(!velho&&ar().nos.length>=LIMITE_NOS)return say(`A árvore chegou ao limite de ${LIMITE_NOS} ramos.`);
janela.close();
mudarArvore(()=>{
if(!velho)return ar().nos.push({id:"n"+uid(),...lugarNovo(req),...dados});
if(velho.on)religar(velho,()=>Object.assign(velho,dados));else Object.assign(velho,dados);
});
}
function repararArvore(){
const nos=ar().nos,ruins=nos.flatMap(n=>n.ef.filter(e=>{const l=alvos(e.tp);return l&&!(e.tp==="dano"&&!e.alvo)&&!l.includes(e.alvo)}).map(e=>({n,e})));
const voltar=nos.filter(n=>n.on&&(n.ap||[]).length<n.ef.length&&n.ef.some(e=>!ruins.some(r=>r.e===e)));
const refeitos=voltar.filter(n=>n.ef.filter(e=>!ruins.some(r=>r.e===e)).length>n.ap.length);
if(refeitos.length)mudarArvore(()=>refeitos.forEach(n=>religar(n)));
modal(`<div class="ramo"><h2>Reparar vínculos</h2>${refeitos.length?`<p>Efeitos aplicados de novo: ${refeitos.map(n=>esc(n.n)).join(", ")}.</p>`:""}${ruins.length?`<p>Estes efeitos apontam para algo que não existe mais na ficha. Escolha outro alvo:</p>${ruins.map(({n,e})=>`<div class="row"><span class="grow"><strong>${esc(n.n)}</strong>: ${esc(textoEfeito(e))}</span>${bt("t-corrigir","Corrigir",n.id)}</div>`).join("")}`:`<p>Todos os efeitos estão ligados à ficha.</p>`}</div>`);
}
function arvoreClick(b){
const {a,i,n:q}=b.dataset,o=ar(),n=i&&noDe(i);
if(a==="t-abrir")return abrirArvore();
if(a==="t-voltar"){pagina="ficha";return mostrar()}
if(a==="t-desfazer")return desfazerArvore();
if(a==="t-editar"){editando=!editando;return telaArvore()}
if(a==="t-nex")return temOP()?mudarNex(+q):mudarNivelDD(+q);
if(a.startsWith("t-dd-"))return cliqueDD(b,n);
if(a==="t-op-usar")return usarArvoreOP();
if(a==="t-op-ver")return formOP(+i);
if(a==="t-op-lista"){janela.close();return escolherOP(esco.n)}
if(a==="t-op-ok")return confirmarOP();
if(a==="t-op-troca"&&n){janela.close();return escolherOP(n)}
if(a==="t-novo")return editarNo(null,n);
if(a==="t-corrigir"&&n)return editarNo(n);
if(a==="t-zoom")return zoomArvore(+q);
if(a==="t-caber")return caberArvore();
if(a==="t-pontos")return (o.pts+ +q>=0)&&mudarArvore(()=>{o.pts+=+q});
if(a==="t-ef-mais"){const max=rasc.max||30;if(rasc.ef.length>=max)return say(rasc.max?`Limite de ${max} bônus aqui.`:"Cada ramo aceita até 30 efeitos.");const e={};tipoEf(e,"attr");rasc.ef.push(e);return pintarEf()}
if(a==="t-ef-menos"){rasc.ef.splice(+i,1);return pintarEf()}
if(a==="t-salvar")return salvarNo();
if(a==="t-reparar")return repararArvore();
if(a==="t-visual")return modal(`<h2>Aparência</h2><p><label><input type="checkbox" data-t="reta" ${o.reta?"checked":""}> Linhas retas entre os ramos</label></p><p><label><input type="checkbox" data-t="limpo" ${o.limpo?"checked":""}> Fundo sem estrelas (mais leve)</label></p>${bt("t-visual-ok","Aplicar","","on")}`);
if(a==="t-visual-ok"){const [r,l]=[...janela.querySelectorAll("[data-t]")].map(c=>c.checked);janela.close();return mudarArvore(()=>{o.reta=r;o.limpo=l})}
if(a==="t-ajuda")return modal(`<h2>Como funciona</h2><p>Em <strong>Editar</strong>, crie ramos, diga de quais eles dependem e o que mudam na ficha. Arraste para organizar.</p><p>Fora da edição, clique em um ramo para gastar pontos. Os efeitos entram na ficha na hora e saem quando você bloqueia o ramo, com os pontos de volta.</p><p>Linha tracejada: basta um dos ramos anteriores.</p>${temOP()?`<p><strong>Ordem Paranormal:</strong> aumente o NEX na caixa de baixo e escolha classe, trilha e poderes nos ramos que se abrem. Só dá para seguir uma classe, e começar por Mundano é opcional. "Novo" cria uma habilidade sua.</p><p>Depois de subir de NEX, use <strong>Calcular pela classe</strong> em Recursos, na ficha, para atualizar PV, PE e Sanidade.</p>`:temDD()?`<p><strong>D&D 5.5:</strong> cada nível do personagem vira um ramo de alguma classe. A primeira classe é livre. Para abrir outra, você precisa de 13 no atributo primário dela e no das classes que já tem.</p><p>Escolha espécie e antecedente no centro. PV, Bônus de Proficiência, perícias, Dados de Vida, espaços de magia e recursos entram na ficha sozinhos, e o que você ajustar à mão é mantido.</p><p>Para desfazer, comece pelo último nível da classe.</p>`:""}`);
if(!n)return;
if(a==="t-desbloquear"){janela.close();if(ehModelo()||n.on||!liberado(n)||o.pts<n.custo)return telaArvore();
mudarArvore(()=>{o.pts-=n.custo;n.pago=n.custo;n.on=true;ligarEfeitos(n)});
const sem=n.ef.length-n.ap.length;return say(`${n.n} desbloqueado.${sem?` ${sem} efeito(s) sem alvo na ficha: use Reparar vínculos.`:""}`)}
if(a==="t-bloquear"){if(!n.on)return janela.close();const p=presosPor(n);if(p.length){janela.close();return say(`Bloqueie antes: ${p.map(x=>x.dd?rotuloDD(x):x.n).join(", ")}.`)}
const imp=n.on&&n.dd&&impedeDD(n);if(imp){janela.close();return say(imp)}
janela.close();return mudarArvore(()=>{desligarEfeitos(n);o.pts+=n.pago||0;n.on=false;delete n.pago;if(n.dd)limparDD(n);else if(n.op)limparOP(n)})}
if(a==="t-apagar"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Excluir mesmo?";return}
const p=n.on?presosPor(n):[];if(p.length){janela.close();return say(`Bloqueie antes: ${p.map(x=>x.dd?rotuloDD(x):x.n).join(", ")}.`)}
const imp=n.on&&n.dd&&impedeDD(n);if(imp){janela.close();return say(imp)}
janela.close();return mudarArvore(()=>{if(n.on){desligarEfeitos(n);o.pts+=n.pago||0;if(n.dd)limparDD(n);else if(n.op)limparOP(n)}o.nos=o.nos.filter(x=>x!==n);o.nos.forEach(x=>x.req=x.req.filter(r=>r!==n.id))})}
}
