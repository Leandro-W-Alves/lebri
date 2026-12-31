// Ficha aberta: blocos, grade, rolagem de dados e edição
const inp=(k,v,cls="grow",type="text",extra="")=>`<input class="${cls}" type="${type}" data-k="${k}" value="${esc(v)}" aria-label="${k.split('.').pop()==='n'?'Nome':'Valor'}" ${extra}>`;
const num=(k,v,extra="")=>inp(k,v,"num","number",extra);
const del=(l,i)=>`<button class="ed" data-a="del" data-l="${l}" data-i="${i}" title="Excluir">✕</button>`;
const add=(l,t)=>`<button class="ed" data-a="add" data-l="${l}">+ ${t}</button>`;
const card=(t,h)=>`<h2>${t}</h2>${h}`;
const texts=(l,t)=>S[l].map((x,i)=>`<div class="row">${inp(`${l}.${i}.n`,x.n)}${del(l,i)}</div><textarea data-k="${l}.${i}.t" placeholder="Descrição">${esc(x.t)}</textarea>`).join("")+add(l,t);
const novo={attrs:()=>({n:"Atributo",v:1}),bars:()=>({n:"Recurso",v:10,m:10,c:"#2e86c1"}),defs:()=>({n:"Defesa",v:0}),skills:()=>sk("Perícia",S.attrs[0]?.n||""),moedas:()=>({n:"Moeda",v:0,q:0}),ident:()=>({n:"Raça",t:""}),itens:()=>({n:"Item",q:1,p:0,t:""}),armas:()=>({n:"Arma",dano:"1d6",t:""})};

const T={perfil:"Personagem",nivel:"Nível",attrs:"Atributos",ident:"Identidade",bars:"Recursos",defs:"Defesas",skills:"Perícias",habs:"Habilidades",moedas:"Riqueza",itens:"Mochila",armas:"Arsenal",extra:"Anotações"};
// [coluna, linha, largura em 12 colunas, altura mínima em linhas]
const PADRAO={perfil:[0,0,4,0],nivel:[0,.5,4,0],attrs:[4,0,8,0],ident:[0,1,4,0],bars:[0,2,4,0],defs:[0,3,4,0],skills:[4,1,4,0],moedas:[4,2,4,0],habs:[8,1,4,0],itens:[8,2,4,0],armas:[8,3,4,0],extra:[0,4,12,0]};
const U=20,G=12,J=8;
const pos=id=>S.layout[id]||(S.layout[id]=[...PADRAO[id]]);
let ativo=null,final={};
function place(){
const g=document.querySelector(".grid");if(!g)return;
const W=g.clientWidth,movel=W<700,feitos=[];let fim=0;
const junto=S.jogo,cards=[...g.children].sort((a,b)=>{const p=pos(a.dataset.id),q=pos(b.dataset.id);return (p[1]-(a.dataset.id===ativo?.5:0))-(q[1]-(b.dataset.id===ativo?.5:0))||p[0]-q[0]});
for(const c of cards){
const id=c.dataset.id,[x,y,w,h]=pos(id);
c.style.width=movel?"100%":junto?`calc(${w/12*100}% - ${J}px)`:`calc(${w/12*100}% - ${G}px)`;
c.style.height="";
c.style.minHeight=junto?"0":h*U+"px";
const alt=junto?c.offsetHeight:Math.ceil((c.offsetHeight+G)/U)*U;
let top=movel?fim:junto?0:y*U;
if(!movel)for(const f of feitos)if(x<f.x+f.w&&f.x<x+w)top=Math.max(top,f.top+f.alt+(junto?J:0));
c.style.left=movel?"0":x/12*100+"%";c.style.top=top+"px";
feitos.push({c,x,w,top,alt});if(!junto)final[id]=movel?y:top/U;fim=Math.max(fim,top+alt+(junto&&movel?J:0));
}
g.style.height=fim+1+"px";
}
const obs=new ResizeObserver(()=>requestAnimationFrame(place));
addEventListener("resize",place);
document.addEventListener("pointerdown",e=>{
const h=e.target.closest(".mv,.rz");if(!h||e.target.closest("button"))return;
const c=h.closest(".card"),g=c.parentElement;if(S.jogo||g.clientWidth<700)return;
e.preventDefault();
for(const k in final)if(S.layout[k])S.layout[k][1]=final[k];
const id=c.dataset.id,p=pos(id),o=[...p],sx=e.pageX,sy=e.pageY,col=g.clientWidth/12,alt=Math.round(c.offsetHeight/U),redim=h.classList.contains("rz");
ativo=id;c.classList.add("drag");
const mover=ev=>{
const dx=Math.round((ev.pageX-sx)/col),dy=Math.round((ev.pageY-sy)/U);
if(redim){p[2]=Math.max(3,Math.min(12-o[0],o[2]+dx));p[3]=Math.max(0,alt+dy)}
else{p[0]=Math.max(0,Math.min(12-o[2],o[0]+dx));p[1]=Math.max(0,o[1]+dy)}
place();
};
const soltar=()=>{
removeEventListener("pointermove",mover);removeEventListener("pointerup",soltar);removeEventListener("pointercancel",soltar);
c.classList.remove("drag");ativo=null;place();
for(const k in final)if(S.layout[k])S.layout[k][1]=final[k];
save();
};
addEventListener("pointermove",mover);addEventListener("pointerup",soltar);addEventListener("pointercancel",soltar);
});

const SIS={rk:"Roll and Keep",as:"Ability Scores",gather:"Gather",formula:"Personalizada (fórmula)"};
const dn=d=>d==="F"?"±":"D"+esc(d);
const ico=d=>`<i class="die-i d${["4","6","8","10","12","20","F"].includes(d)?d:"20"}">${d==="F"?"±":esc(d)}</i>`;
let pop=false;
function render(){
const R=document.documentElement;R.dataset.t=S.tema;R.style.setProperty("--ac",S.cor);
let skills=S.skills.map((x,i)=>[x,i]);
if(S.ordem==="az")skills.sort((a,b)=>a[0].n.localeCompare(b[0].n));
if(S.ordem==="bonus")skills.sort((a,b)=>b[0].b-a[0].b);
const opt=(v,t,s)=>`<option value="${esc(v)}" ${v===s?"selected":""}>${esc(t)}</option>`;
const abas={transf:"Transformações",passivas:"Passivas",desc:"Descrição",arvore:"Árvore de habilidades"};
const carga=S.itens.reduce((t,x)=>t+x.q*x.p,0);
const app=document.getElementById("app");app.className=S.jogo?"jogo":"";
const mod=ehModelo();
const B={
nivel:`<div class="row">${inp("nivel.n",S.nivel.n,"rotulo")}${inp("nivel.v",S.nivel.v,"grow big","text",'placeholder="—"')}</div>`,
perfil:mod?`<p class="dica">O nome e a foto do personagem são preenchidos ao criar a ficha.</p>`:`<div class="row">${S.foto.startsWith?.("data:image/")?`<img class="face" src="${esc(S.foto)}" alt="Retrato">`:`<span class="face">Foto</span>`}<div class="grow">${inp("nome",S.nome,"big","text",'placeholder="Nome do personagem"')}</div></div><div class="row ed"><label class="btn">${S.foto?"Trocar foto":"Adicionar foto"}<input type="file" accept="image/*" id="foto" hidden></label>${S.foto?`<button data-a="semfoto">Remover foto</button>`:""}</div>`,
attrs:`<div class="row sis"><strong class="grow">Sistema</strong>${S.jogo?`<span>${dn(S.dado)}</span><span>${SIS[S.sis]}</span>`:`<button data-a="pop" aria-expanded="${pop}">${ico(S.dado)} ${dn(S.dado)}</button><select data-k="sis" aria-label="Sistema de rolagem">${Object.entries(SIS).map(([k,t])=>opt(k,t,S.sis)).join("")}</select>`}</div>${!S.jogo&&pop?`<div class="pop"><div class="row">${["4","6","8","10","12","20","F"].map(d=>`<button class="${S.dado===d?"on":""}" data-a="dado" data-v="${d}" title="${dn(d)}">${ico(d)}</button>`).join("")}</div><div class="row">Personalizado: d <input class="num" type="number" id="custom" min="2" max="1000" value="20" aria-label="Faces do dado"><button data-a="custom">Usar</button></div></div>`:""}${!S.jogo&&S.sis==="formula"?`<div class="row">Fórmula ${inp("formula",S.formula)}</div><p class="dica">Use dados, atributo, bonus e números. Ex.: 1d + atributo + bonus</p>`:""}<div class="attrs">${S.attrs.map((x,i)=>`<div class="hex"><button class="die" data-a="attr" data-i="${i}" title="Rolar">${esc(x.v)}</button>${inp(`attrs.${i}.n`,x.n)}<div class="ed">${num(`attrs.${i}.v`,x.v)} ${del("attrs",i)}</div></div>`).join("")}</div>${add("attrs","Atributo")}`,
ident:card("Identidade",S.ident.map((x,i)=>`<div class="row">${inp(`ident.${i}.n`,x.n,"rotulo")}${inp(`ident.${i}.t`,x.t)}${del("ident",i)}</div>`).join("")+add("ident","Raça, classe ou origem")),
bars:card("Recursos",S.bars.map((x,i)=>`<div class="row">${inp(`bars.${i}.n`,x.n)}<input class="ed" type="color" data-k="bars.${i}.c" value="${esc(x.c)}">${del("bars",i)}</div><div class="bar"><i style="width:${Math.max(0,Math.min(100,x.v/x.m*100||0))}%;background:${esc(x.c)}"></i></div><div class="row">${[-5,-1].map(n=>`<button data-a="step" data-i="${i}" data-n="${n}">${n}</button>`).join("")}${num(`bars.${i}.v`,x.v)} / ${num(`bars.${i}.m`,x.m)}${[1,5].map(n=>`<button data-a="step" data-i="${i}" data-n="${n}">+${n}</button>`).join("")}</div>`).join("")+add("bars","Barra")),
defs:card("Defesas",S.defs.map((x,i)=>`<div class="row">${inp(`defs.${i}.n`,x.n)}${num(`defs.${i}.v`,x.v)}${del("defs",i)}</div>`).join("")+add("defs","Defesa")),
skills:card("Perícias",`<div class="row"><input class="grow" id="busca" placeholder="Buscar perícia"><select data-k="ordem" aria-label="Ordem">${opt("padrao","Padrão",S.ordem)}${opt("az","A–Z",S.ordem)}${opt("bonus","Maior bônus",S.ordem)}</select></div><div class="cab"><span>Atributo</span><span>Bônus</span><span>+D</span></div>`+skills.map(([x,i])=>`<div class="sk"><div class="row"><button data-a="skill" data-i="${i}" title="Rolar">🎲</button>${inp(`skills.${i}.n`,x.n)}${del("skills",i)}</div><div class="row"><select data-k="skills.${i}.a" aria-label="Atributo" title="Atributo">${S.attrs.map(a=>opt(a.n,a.n,x.a)).join("")}</select>${num(`skills.${i}.b`,x.b,'title="Bônus"')}${num(`skills.${i}.d`,x.d,'title="Dados extras"')}</div></div>`).join("")+add("skills","Perícia")),
habs:card("Habilidades",texts("habs","Habilidade")),
moedas:card("Riqueza",S.moedas.map((x,i)=>`<div class="row">${inp(`moedas.${i}.n`,x.n)}${del("moedas",i)}</div><div class="big">${(+x.v).toLocaleString("pt-BR",{minimumFractionDigits:2})}</div><div class="row">${num(`moedas.${i}.q`,x.q,'step="0.01"')}<button data-a="money" data-i="${i}" data-n="1">Adicionar</button><button data-a="money" data-i="${i}" data-n="-1">Gastar</button></div>`).join("")+add("moedas","Nova moeda")),
itens:card("Mochila",S.itens.map((x,i)=>`<div class="row">${inp(`itens.${i}.n`,x.n)}${del("itens",i)}</div><div class="row">Qtd ${num(`itens.${i}.q`,x.q)} Peso ${num(`itens.${i}.p`,x.p,'step="0.1"')}</div>`).join("")+`<p>Carga total: ${+carga.toFixed(2)}</p>`+add("itens","Item")),
armas:card("Arsenal",S.armas.map((x,i)=>`<div class="row">${inp(`armas.${i}.n`,x.n)}${inp(`armas.${i}.dano`,x.dano,"num")}<button data-a="dano" data-i="${i}">Rolar dano</button>${del("armas",i)}</div>`).join("")+add("armas","Arma")),
extra:`<div class="row tabs">${Object.entries(abas).map(([k,t])=>`<button class="${S.aba===k?"on":""}" data-a="aba" data-v="${k}">${t}</button>`).join("")}</div>
${S.aba==="desc"?`<textarea data-k="desc" rows="8" placeholder="História, aparência, anotações">${esc(S.desc)}</textarea>`:texts(S.aba,"Adicionar")}`};
const bloco=id=>`<section class="card" data-id="${id}"><div class="mv" title="Arraste para mover"><span>⠿ ${id==="nivel"?esc(S.nivel.n):T[id]}</span>${id==="nivel"?"":`<button data-a="hide" data-i="${id}" title="Ocultar bloco">✕</button>`}</div>${B[id]}<div class="rz" title="Arraste para redimensionar"></div></section>`;
app.innerHTML=`
<header>
${mod?`<button data-a="nav" data-v="modelos">← Voltar</button><h1>Modelo</h1><input class="grow nome-modelo" data-k="modelo" value="${esc(S.modelo)}" maxlength="60" aria-label="Nome do modelo" placeholder="Nome do modelo">`:`<button data-a="nav" data-v="personagens">← Voltar</button><h1 class="grow">Ficha</h1>
<button data-a="jogo">${S.jogo?"Editar ficha":"Modo de jogo"}</button>`}
<select data-k="tema" aria-label="Tema">${opt("escuro","Escuro",S.tema)}${opt("claro","Claro",S.tema)}</select>
<input type="color" data-k="cor" value="${esc(S.cor)}" title="Cor da ficha">
<button class="ed" data-a="reset">Restaurar layout</button>${mod?bt("m-exp","Exportar modelo")+bt("m-usar","Criar ficha","m:"+S.id,"on"):`${bt("m-daficha","Usar como modelo")}<button data-a="exp">Exportar</button><label class="btn">Importar <input type="file" id="imp" accept=".json" hidden></label>`}
</header>
${S.ocultos.length?`<div class="row ed">Blocos ocultos: ${S.ocultos.filter(id=>T[id]).map(id=>`<button data-a="show" data-i="${id}">+ ${T[id]}</button>`).join("")}</div>`:""}
<div class="grid">${Object.keys(T).filter(id=>!S.ocultos.includes(id)).map(bloco).join("")}</div>`;
place();
obs.disconnect();app.querySelectorAll(".grid .card").forEach(c=>obs.observe(c));
}

const rnd=f=>1+Math.floor(Math.random()*f);
function roll(nome,v,bonus=0,extra=0){
v=+v||0;bonus=+bonus||0;extra=+extra||0;
const f=S.dado,lim=n=>Math.max(1,Math.min(50,n)),lanca=(n,f)=>Array.from({length:n},()=>f==="F"?rnd(3)-2:rnd(+f)),soma=d=>d.reduce((a,b)=>a+b,0);
let d=[],total;
if(S.sis==="formula"){
const t=S.formula.toLowerCase().replace(/b[oô]nus/g,bonus).replace(/atributo/g,v).replace(/dados/g,extra).replace(/[\s()]/g,"").replace(/\+-/g,"-");
if(!/^([+-]?(\d*d(\d+|f)?|\d+))+$/.test(t))return say("Fórmula inválida. Ex.: 1d + atributo + bonus");
total=0;
for(const [,sinal,termo] of t.matchAll(/([+-]?)(\d*d(?:\d+|f)?|\d+)/g)){
let val=+termo;
if(termo.includes("d")){const [n,x]=termo.split("d"),r=lanca(n===""?1:Math.min(50,+n),x==="f"?"F":x||f);d.push(...r);val=soma(r)}
total+=sinal==="-"?-val:val;
}
}else{
d=lanca(S.sis==="as"?lim(1+extra):lim(v+extra),f);
total=(S.sis==="gather"?soma(d):Math.max(...d))+bonus+(S.sis==="as"?Math.floor((v-10)/2):0);
}
rolou(`${nome}: ${total} (dados: ${d.join(", ")||"nenhum"})`);
}

// Ações dos botões da ficha (chamada por app.js)
function acaoFicha(b){
const {a,l,i,n,v}=b.dataset,x=+i;
if(a==="add")S[l].push(novo[l]?.()||{n:"Novo",t:""});
if(a==="del"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Excluir?";return}S[l].splice(x,1)}
if(a==="step"){const r=S.bars[x];r.v=Math.max(0,Math.min(r.m,r.v+ +n))}
if(a==="money"){const m=S.moedas[x];m.v=Math.round((m.v+n*Math.abs(m.q))*100)/100;m.q=0}
if(a==="hide")S.ocultos.push(i);
if(a==="show")S.ocultos=S.ocultos.filter(k=>k!==i);
if(a==="reset"){S.layout={};S.ocultos=[]}
if(a==="pop"){pop=!pop;return render()}
if(a==="dado"){S.dado=v;pop=false}
if(a==="custom"){const n=Math.floor(+document.getElementById("custom").value);if(!(n>=2&&n<=1000))return say("Escolha um dado de 2 a 1000 faces.");S.dado=String(n);pop=false}
if(a==="semfoto")S.foto="";
if(a==="jogo")S.jogo=!S.jogo;
if(a==="aba")S.aba=v;
if(a==="attr")return roll(S.attrs[x].n,S.attrs[x].v);
if(a==="skill"){const s=S.skills[x];return roll(s.n,S.attrs.find(t=>t.n===s.a)?.v||0,s.b,s.d)}
if(a==="dano"){const w=S.armas[x],m=/^(\d{1,2})d(\d{1,4})([+-]\d+)?$/i.exec(w.dano.replace(/\s/g,""));
if(!m)return say("Escreva o dano assim: 2d6+3");
const d=Array.from({length:+m[1]},()=>rnd(+m[2]));
return rolou(`${w.n}: ${d.reduce((s,t)=>s+t,0)+ +(m[3]||0)} (dados: ${d.join(", ")})`)}
if(a==="exp"){const u=document.createElement("a");u.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"}));u.download=(S.nome||"ficha")+".json";u.click();return}
save();render();
}

document.addEventListener("input",e=>{
const t=e.target;
if(t.id==="busca"){document.querySelectorAll(".sk").forEach(r=>r.hidden=!r.querySelector("input").value.toLowerCase().includes(t.value.toLowerCase()));return}
if(!t.dataset.k)return;
const p=t.dataset.k.split("."),last=p.pop(),o=p.reduce((o,k)=>o[k],S);
if(p[0]==="attrs"&&last==="n")S.skills.forEach(s=>{if(s.a===o.n)s.a=t.value});
o[last]=t.type==="number"?+t.value||0:t.value;
save();
});

document.addEventListener("change",e=>{
const t=e.target,f=t.files?.[0];
if(t.id==="foto"&&f){const img=new Image();img.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,300/Math.max(img.width,img.height));c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);S.foto=c.toDataURL("image/jpeg",.85);URL.revokeObjectURL(img.src);save();render()};img.src=URL.createObjectURL(f)}
else if(t.id==="imp"&&f)f.text().then(x=>{const d=JSON.parse(x);if(d?.tipo===TIPO_MODELO)return say("Este arquivo é um modelo. Importe em Personagens, Modelos.");if(!Array.isArray(d.attrs)||!Array.isArray(d.skills))throw 0;S=nova(d);migrar();DB.fichas.push(S);save();abrir(S)}).catch(()=>say("Arquivo inválido. Escolha um .json exportado por este site."));
else if(t.dataset.k&&(t.tagName==="SELECT"||t.type==="number"||t.type==="color"||t.dataset.k.startsWith("attrs.")))setTimeout(render,150);
});
