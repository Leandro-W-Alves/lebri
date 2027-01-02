// Ficha aberta: blocos, grade, rolagem de dados e edição
const inp=(k,v,cls="grow",type="text",extra="")=>`<input class="${cls}" type="${type}" data-k="${k}" value="${esc(v)}" aria-label="${k.split('.').pop()==='n'?'Nome':'Valor'}" ${extra}>`;
const num=(k,v,extra="")=>inp(k,v,"num","number",extra);
const del=(l,i)=>`<button class="ed" data-a="del" data-l="${l}" data-i="${i}" title="Excluir">✕</button>`;
const add=(l,t)=>`<button class="ed" data-a="add" data-l="${l}">+ ${t}</button>`;
const card=(t,h)=>`<h2>${t}</h2>${h}`;
// lista por caminho: "habs" ou "blocos.0.itens"
const listaDe=l=>l.split(".").reduce((o,k)=>o[k],S);
const texts=(l,t)=>listaDe(l).map((x,i)=>`<div class="item${x.on?" ativo":""}"><div class="row">${inp(`${l}.${i}.n`,x.n)}${chaveAtivo(l,x,i)}${del(l,i)}</div><textarea data-k="${l}.${i}.t" placeholder="Descrição">${esc(x.t)}</textarea>${rodapeAtivo(l,x,i)}</div>`).join("")+add(l,t);
const novo={attrs:()=>({n:"Atributo",v:1}),bars:()=>({n:"Recurso",v:10,m:10,c:"#2e86c1"}),defs:()=>({n:"Defesa",v:0}),skills:()=>sk("Perícia",S.attrs[0]?.n||""),moedas:()=>({n:"Moeda",v:0,q:0}),ident:()=>({n:S.criatura?"Característica":"Raça",t:""}),itens:()=>({n:"Item",q:1,p:0,t:""}),armas:()=>S.criatura?{n:"Ataque",dano:"1d6",d:S.sis==="as"?0:1,b:0,t:""}:{n:"Arma",dano:"1d6",t:""}};

const T={perfil:"Personagem",nivel:"Nível",attrs:"Atributos",ident:"Identidade",bars:"Recursos",defs:"Defesas",skills:"Perícias",habs:"Habilidades",moedas:"Riqueza",itens:"Mochila",armas:"Arsenal",estado:"Mazelas e Fardos",extra:"Anotações"};
// [coluna, linha, largura em 12 colunas, altura mínima em linhas]
const PADRAO={perfil:[0,0,4,0],nivel:[0,.5,4,0],attrs:[4,0,8,0],ident:[0,1,4,0],bars:[0,2,4,0],defs:[0,3,4,0],skills:[4,1,4,0],moedas:[4,2,4,0],habs:[8,1,4,0],itens:[8,2,4,0],armas:[8,3,4,0],extra:[0,4,12,0],estado:[0,5,12,0]};
const U=20,G=12,J=8;
// blocos criados pelo usuário começam lado a lado, abaixo dos outros
const posBloco=(id,y=5)=>{const i=Math.max(0,S.blocos.findIndex(b=>b.id===id));return [i%3*4,y+Math.floor(i/3),4,0]};
const pos=id=>S.layout[id]||(S.layout[id]=[...((S.criatura?(ehObl()?PADRAO_OBL_CRI:PADRAO_CRI):ehObl()?PADRAO_OBL:PADRAO)[id]||posBloco(id))]);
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

const SIS={rk:"Roll and Keep",as:"Ability Scores",gather:"Gather",obl:"Oblívio (Tabela de Acerto)",formula:"Personalizada (fórmula)"};
const dn=d=>d==="F"?"±":"D"+esc(d);
const ico=d=>`<i class="die-i d${["4","6","8","10","12","20","F"].includes(d)?d:"20"}">${d==="F"?"±":esc(d)}</i>`;
let pop=false;
function render(){
const mudou=calcularDD();if(recalcular()||mudou)save();
const R=document.documentElement;R.dataset.t=S.tema;R.style.setProperty("--ac",S.cor);
let skills=S.skills.map((x,i)=>[x,i]);
if(S.ordem==="az")skills.sort((a,b)=>a[0].n.localeCompare(b[0].n));
if(S.ordem==="bonus")skills.sort((a,b)=>b[0].b-a[0].b);
const opt=(v,t,s)=>`<option value="${esc(v)}" ${v===s?"selected":""}>${esc(t)}</option>`;
const cri=!!S.criatura,obl=ehObl(),nomes={...(cri?T_CRI:T),...(obl&&(cri?T_OBL_CRI:T_OBL))},titulo=id=>id==="nivel"?S.nivel.n:nomes[id]||S.blocos.find(b=>b.id===id)?.n||"Bloco sem nome";
const abas=obl?(cri?ABAS_OBL_CRI:ABAS_OBL):cri?ABAS_CRI:{transf:"Transformações",passivas:"Passivas",desc:"Descrição",arvore:"Árvore de habilidades"};
const aba=Object.hasOwn(abas,S.aba)?S.aba:"desc";
const carga=S.itens.reduce((t,x)=>t+x.q*x.p,0);
const app=document.getElementById("app");app.className=(S.jogo?"jogo":"")+(cri?" criatura":"")+(obl?" obl":"");
const mod=ehModelo();
const B={
nivel:`<div class="row">${inp("nivel.n",S.nivel.n,"rotulo")}${inp("nivel.v",S.nivel.v,"grow big","text",'placeholder="—"')}</div>${linhaNex()}${botaoNivel()}`,
perfil:mod?`<p class="dica">O nome e a foto ${cri?"da criatura":"do personagem"} são preenchidos ao criar a ${cri?"criatura":"ficha"}.</p>`:`<div class="row">${S.foto.startsWith?.("data:image/")?`<img class="face" src="${esc(S.foto)}" alt="Retrato">`:`<span class="face">Foto</span>`}<div class="grow">${inp("nome",S.nome,"big","text",`placeholder="Nome ${cri?"da criatura":"do personagem"}"`)}</div></div><div class="row ed"><label class="btn">${S.foto?"Trocar foto":"Adicionar foto"}<input type="file" accept="image/*" id="foto" hidden></label>${S.foto?`<button data-a="semfoto">Remover foto</button>`:""}</div>`,
attrs:`<div class="row sis"><strong class="grow">✦ LebriFichas</strong>${S.jogo?`<span>${dn(obl?"20":S.dado)}</span><span>${SIS[S.sis]}</span>`:`${obl?"":`<button data-a="pop" aria-expanded="${pop}">${ico(S.dado)} ${dn(S.dado)}</button>`}<select data-k="sis" aria-label="Sistema de rolagem">${Object.entries(SIS).map(([k,t])=>opt(k,t,S.sis)).join("")}</select>`}</div>${!S.jogo&&pop&&!obl?`<div class="pop"><div class="row">${["4","6","8","10","12","20","F"].map(d=>`<button class="${S.dado===d?"on":""}" data-a="dado" data-v="${d}" title="${dn(d)}">${ico(d)}</button>`).join("")}</div><div class="row">Personalizado: d <input class="num" type="number" id="custom" min="2" max="1000" value="20" aria-label="Faces do dado"><button data-a="custom">Usar</button></div></div>`:""}${!S.jogo&&S.sis==="formula"?`<div class="row">Fórmula ${inp("formula",S.formula)}</div><p class="dica">Use dados, atributo, bonus e números. Ex.: 1d + atributo + bonus</p>`:""}${rodaAtributos()}`,
ident:card(nomes.ident,S.ident.map((x,i)=>`<div class="row">${inp(`ident.${i}.n`,x.n,"rotulo")}${inp(`ident.${i}.t`,x.t)}${del("ident",i)}</div>`).join("")+add("ident",cri?"Característica":"Raça, classe ou origem")),
bars:card("Recursos",botoesBarras()+S.bars.map((x,i)=>x.oc?"":`<div class="row">${inp(`bars.${i}.n`,x.n)}<input class="ed" type="color" data-k="bars.${i}.c" value="${esc(x.c)}">${del("bars",i)}</div><div class="bar"><i style="width:${Math.max(0,Math.min(100,x.v/x.m*100||0))}%;background:${esc(x.c)}"></i></div><div class="row">${[-5,-1].map(n=>`<button data-a="step" data-i="${i}" data-n="${n}">${n}</button>`).join("")}${num(`bars.${i}.v`,x.v)} / ${num(`bars.${i}.m`,x.m)}${[1,5].map(n=>`<button data-a="step" data-i="${i}" data-n="${n}">+${n}</button>`).join("")}</div>`).join("")+add("bars","Barra")),
defs:card("Defesas",S.defs.map((x,i)=>`<div class="row">${inp(`defs.${i}.n`,x.n)}${num(`defs.${i}.v`,x.v)}${del("defs",i)}</div>`).join("")+add("defs","Defesa")),
skills:card(nomes.skills,`<div class="row"><input class="grow" id="busca" placeholder="Buscar perícia"><select data-k="ordem" aria-label="Ordem">${opt("padrao","Padrão",S.ordem)}${opt("az","A–Z",S.ordem)}${opt("bonus","Maior bônus",S.ordem)}</select></div><div class="cab"><span>Atributo</span><span>Bônus</span><span>+D</span></div>`+skills.map(([x,i])=>`<div class="sk"><div class="row"><button data-a="skill" data-i="${i}" title="Rolar">🎲</button>${inp(`skills.${i}.n`,x.n)}${del("skills",i)}</div><div class="row"><select data-k="skills.${i}.a" aria-label="Atributo" title="Atributo">${S.attrs.map(a=>opt(a.n,a.n,x.a)).join("")}</select>${num(`skills.${i}.b`,x.b,'title="Bônus"')}${num(`skills.${i}.d`,x.d,'title="Dados extras"')}</div></div>`).join("")+add("skills","Perícia")),
habs:card("Habilidades",texts("habs","Habilidade")),
moedas:card("Riqueza",S.moedas.map((x,i)=>`<div class="row">${inp(`moedas.${i}.n`,x.n)}${del("moedas",i)}</div><div class="big">${(+x.v).toLocaleString("pt-BR",{minimumFractionDigits:2})}</div><div class="row">${num(`moedas.${i}.q`,x.q,'step="0.01"')}<button data-a="money" data-i="${i}" data-n="1">Adicionar</button><button data-a="money" data-i="${i}" data-n="-1">Gastar</button></div>`).join("")+add("moedas","Nova moeda")),
itens:card(nomes.itens,S.itens.map((x,i)=>`<div class="row">${inp(`itens.${i}.n`,x.n)}${del("itens",i)}</div><div class="row">Qtd ${num(`itens.${i}.q`,x.q)} Peso ${num(`itens.${i}.p`,x.p,'step="0.1"')}</div>`).join("")+`<p>Carga total: ${+carga.toFixed(2)}</p>`+add("itens","Item")),
armas:cri?card("Ataques",S.armas.map((x,i)=>`<div class="ataque"><div class="row">${inp(`armas.${i}.n`,x.n)}${del("armas",i)}</div><div class="row"><label>${S.sis==="as"?"+D":"Dados"} ${num(`armas.${i}.d`,x.d||0,S.sis==="as"?'title="Dados extras"':'title="Quantos dados rolar"')}</label><label>Bônus ${num(`armas.${i}.b`,x.b||0)}</label><button data-a="ataque" data-i="${i}">🎲 Atacar</button><label>Dano ${inp(`armas.${i}.dano`,x.dano,"num")}</label><button data-a="dano" data-i="${i}">🎲 Dano</button></div>${inp(`armas.${i}.t`,x.t,"largo","text",'placeholder="Alcance, crítico e efeitos"')}</div>`).join("")+add("armas","Ataque")):card("Arsenal",S.armas.map((x,i)=>`<div class="row">${inp(`armas.${i}.n`,x.n)}${inp(`armas.${i}.dano`,x.dano,"num")}<button data-a="dano" data-i="${i}">Rolar dano</button>${del("armas",i)}</div>`).join("")+add("armas","Arma")),
extra:`<div class="row tabs">${Object.entries(abas).map(([k,t])=>`<button class="${aba===k?"on":""}" data-a="aba" data-v="${k}">${t}${LIMITE_EF[k]&&S[k].some(x=>x.on)?` <span title="Tem algo ligado">●</span>`:""}</button>`).join("")}</div>
${aba==="desc"?`<textarea data-k="desc" rows="8" placeholder="História, aparência, anotações">${esc(S.desc)}</textarea>`:(aba==="arvore"&&!cri?`<p>${bt("t-abrir","🌌 Abrir a árvore de habilidades","","on")}</p>`:"")+texts(aba,"Adicionar")}`};
if(obl){const {attrs,...outros}=blocosObl(nomes);Object.assign(B,outros);B.attrs+=attrs}
S.blocos.forEach((b,i)=>B[b.id]=`<div class="row">${inp(`blocos.${i}.n`,b.n,"big","text",'maxlength="60" placeholder="Nome do bloco"')}</div>${texts(`blocos.${i}.itens`,"Adicionar")}`);
const bloco=id=>`<section class="card" data-id="${esc(id)}"><div class="mv" title="Arraste para mover"><span>⠿ ${esc(titulo(id))}</span>${id==="nivel"?"":nomes[id]?`<button data-a="hide" data-i="${id}" title="Ocultar bloco">✕</button>`:`<button data-a="delbloco" data-i="${esc(id)}" title="Excluir bloco">✕</button>`}</div>${B[id]}<div class="rz" title="Arraste para redimensionar"></div></section>`;
app.innerHTML=`
<header>
${mod?`<button data-a="nav" data-v="${cri?"modeloscriatura":"modelos"}">← Voltar</button><h1>Modelo</h1><input class="grow nome-modelo" data-k="modelo" value="${esc(S.modelo)}" maxlength="60" aria-label="Nome do modelo" placeholder="Nome do modelo">`:`<button data-a="nav" data-v="${cri?"bestiario":"personagens"}">← Voltar</button><h1 class="grow">${esc(S.nome||(cri?"Criatura":"Ficha"))}</h1>
<button class="on" data-a="jogo">${S.jogo?`Editar ${cri?"criatura":"ficha"}`:"Modo de jogo"}</button>${chipMesa()}`}
${mod||cri?"":bt("of-ficha","Ferramentas")+bt("inv-abrir","Mochila e receitas")+bt("reg-abrir","Regras por turno")+bt("of-copia","Salvar versão")+bt("ses-retrato","Projetar retrato")+bt("ses-plano","Simular em cópia")}${bt("link-gerar","Compartilhar por link")}<select data-k="tema" aria-label="Tema">${opt("escuro","Escuro",S.tema)}${opt("claro","Claro",S.tema)}${opt("bosque","Bosque",S.tema)}${opt("tinta","Pergaminho",S.tema)}${opt("abismo","Abismo",S.tema)}</select>
<input type="color" data-k="cor" value="${esc(S.cor)}" title="Cor">
${cri?"":bt("t-abrir",`✧ Árvore${S.skt?.nos?.length?` (${S.skt.nos.filter(n=>n.on).length}/${S.skt.nos.length})`:""}`)}${bt("novobloco","+ Criar bloco","","ed")}<button class="ed" data-a="reset">Restaurar layout</button>${mod?bt("m-exp","Exportar modelo")+bt("m-usar",cri?"Criar criatura":"Criar ficha","m:"+S.id,"on"):`${bt("m-daficha","Usar como modelo")}<button data-a="exp">Exportar</button>${cri?"":`<label class="btn">Importar <input type="file" id="imp" accept=".json" hidden></label>`}`}
</header>
${S.ocultos.length&&!cri?`<div class="row ed">Blocos ocultos: ${S.ocultos.filter(id=>T[id]).map(id=>`<button data-a="show" data-i="${id}">+ ${esc(titulo(id))}</button>`).join("")}</div>`:""}
<div class="grid">${[...Object.keys(T).filter(id=>!S.ocultos.includes(id)&&(id!=="estado"||obl)),...S.blocos.map(b=>b.id)].map(bloco).join("")}</div>`;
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
if(a.startsWith("atrib-"))return acaoAtributo(b);
if(a.startsWith("o-"))return acaoObl(b);
if(a.startsWith("x-"))return acaoAtivos(b);
if(a.startsWith("g-"))return acaoOP(b);
if(a==="novobloco"){modal(`<h2>Criar bloco</h2><p>Nome do bloco<input class="largo" id="nb" maxlength="60" placeholder="Ex.: Rituais, Aliados, Fraquezas"></p>${bt("criarbloco","Criar bloco","","on")}`);return document.getElementById("nb").focus()}
if(a==="criarbloco"){const campo=document.getElementById("nb"),nome=campo.value.trim();if(!nome){campo.focus();return say("Dê um nome ao bloco.")}
const id="x"+uid(),y=Math.max(4,...Object.values(S.layout).map(p=>p[1]));
S.blocos.push({id,n:nome,itens:[]});S.layout[id]=posBloco(id,y+1);janela.close();save();render();
return document.querySelector(`[data-id="${id}"]`).scrollIntoView({block:"center"})}
if(a==="delbloco"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Excluir bloco?";return}S.blocos=S.blocos.filter(x=>x.id!==i);delete S.layout[i]}
if(a==="add")listaDe(l).push((ehObl()&&novoObl(l))||novo[l]?.()||{n:"Novo",t:""});
if(a==="del"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Excluir?";return}if(LIMITE_EF[l])desligarAtivo(S[l][x]);listaDe(l).splice(x,1)}
if(a==="step"){const r=S.bars[x];r.v=Math.max(0,Math.min(r.m,r.v+ +n))}
if(a==="money"){const m=S.moedas[x];m.v=Math.round((m.v+n*Math.abs(m.q))*100)/100;m.q=0}
if(a==="hide"){S.ocultos.push(i);if(S.criatura)say("Bloco ocultado. Use Restaurar layout para trazê-lo de volta.")}
if(a==="show")S.ocultos=S.ocultos.filter(k=>k!==i);
if(a==="reset"){S.layout={};S.ocultos=S.criatura?[...OCULTOS_CRI]:ehObl()?["moedas"]:[]}
if(a==="pop"){pop=!pop;return render()}
if(a==="dado"){S.dado=v;pop=false}
if(a==="custom"){const n=Math.floor(+document.getElementById("custom").value);if(!(n>=2&&n<=1000))return say("Escolha um dado de 2 a 1000 faces.");S.dado=String(n);pop=false}
if(a==="semfoto")S.foto="";
if(a==="jogo")S.jogo=!S.jogo;
if(a==="aba")S.aba=v;
if(a==="attr"&&ehObl())return say("Em Oblívio, os testes usam Conhecimentos ou Regiões do corpo, não Atributos.");
if(a==="attr")return roll(S.attrs[x].n,S.attrs[x].v);
if(a==="skill"){const s=S.skills[x];if(ehObl())return testeObl(s.n,(s.e?2:0)+(+s.b||0));return roll(s.n,S.attrs.find(t=>t.n===s.a)?.v||0,s.b,s.d)}
if(ehObl()&&(a==="ataque"||a==="dano")){const w=i==="d"?{n:"Desarmado",dano:""}:S.armas[x];return a==="ataque"?combateObl(w.n):danoObl(w.n,w.dano,i==="d"?0:bonusDano(w.n))}
if(a==="ataque"){const w=S.armas[x];return S.sis==="as"?roll(w.n,10,w.b,w.d):roll(w.n,w.d,w.b)}
if(a==="dano"){const w=S.armas[x],m=/^(\d{1,2})d(\d{1,4})([+-]\d+)?$/i.exec(w.dano.replace(/\s/g,""));
if(!m)return say("Escreva o dano assim: 2d6+3");
const d=Array.from({length:+m[1]},()=>rnd(+m[2])),ex=bonusDano(w.n);
return rolou(`${w.n}: ${d.reduce((s,t)=>s+t,0)+ +(m[3]||0)+ex} (dados: ${d.join(", ")}${ex?`; bônus ${sinal(ex)}`:""})`)}
if(a==="exp"){const u=document.createElement("a");u.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"}));u.download=(S.nome||"ficha")+".json";u.click();return}
save();render();
}

document.addEventListener("input",e=>{
const t=e.target;
if(t.id==="busca"){document.querySelectorAll(".sk").forEach(r=>r.hidden=!r.querySelector("input").value.toLowerCase().includes(t.value.toLowerCase()));return}
if(!t.dataset.k)return;
const p=t.dataset.k.split("."),last=p.pop(),o=p.reduce((o,k)=>o[k],S);
if(p[0]==="attrs"&&last==="n")S.skills.forEach(s=>{if(s.a===o.n)s.a=t.value});
if(last==="n"){renomeou(p[0],o.n,t.value);renomeouNaArvore(p[0],o.n,t.value)}
o[last]=t.type==="checkbox"?t.checked:t.type==="number"?+t.value||0:t.value;
save();
});

document.addEventListener("change",e=>{
const t=e.target,f=t.files?.[0];
if(t.id==="foto"&&f){const img=new Image();img.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,300/Math.max(img.width,img.height));c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);S.foto=c.toDataURL("image/jpeg",.85);URL.revokeObjectURL(img.src);save();render()};img.src=URL.createObjectURL(f)}
else if(t.id==="imp"&&f)f.text().then(x=>{const d=JSON.parse(x);if(d?.tipo===TIPO_MODELO)return say("Este arquivo é um modelo. Importe em Personagens, Modelos.");if(d?.criatura)return say("Este arquivo é uma criatura. Importe no Bestiário.");if(!Array.isArray(d.attrs)||!Array.isArray(d.skills))throw 0;S=nova({...d,calculos:lista(d.calculos).map(x=>({n:txt(x?.n),expr:txt(x?.expr,200)})),refs:lista(d.refs).map(x=>({n:txt(x?.n),livro:txt(x?.livro,255),pag:limitarMesa(x?.pag)||1})),blocos:limpaBlocos(d.blocos),...(d.obl&&{obl:limpaObl(d.obl)}),...(d.skt&&{skt:limpaArvore(d.skt,true)}),...Object.fromEntries(["habs","transf","passivas"].map(l=>[l,limpaTextos(l,d[l],true)])),...(d.op&&{op:limpaRegrasOP(d.op)}),...(d.dnd&&{dnd:limpaDD(d.dnd)})});migrar();DB.fichas.push(S);save();abrir(S)}).catch(()=>say("Arquivo inválido. Escolha um .json exportado por este site."));
else if(t.dataset.k&&(t.tagName==="SELECT"||["number","color","checkbox"].includes(t.type)||(ehObl()&&(t.dataset.k==="nivel.v"||/^(defs|bars)\./.test(t.dataset.k)))||t.dataset.k.startsWith("attrs.")||/^blocos\.\d+\.n$/.test(t.dataset.k)))setTimeout(render,150);
});
