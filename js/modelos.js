// Modelos de ficha criados pelo usuário: lista, criação, importação e exportação
// Um modelo tem o mesmo formato de uma ficha (o nome dele fica em "modelo"), por isso usa o mesmo editor
DB.modelos=(Array.isArray(DB.modelos)?DB.modelos:[]).map(m=>({...structuredClone(base),...m}));
const TIPO_MODELO="forja-modelo";
const ehModelo=()=>DB.modelos.includes(S);

// Copia só os campos conhecidos. Com soEstrutura, descarta também os dados do personagem
function limpaModelo(d,soEstrutura=false){
if(!Array.isArray(d?.attrs)||!Array.isArray(d?.skills))throw new Error("modelo inválido");
const itens=l=>Array.isArray(d[l])?d[l].slice(0,500):[],n=v=>Number.isFinite(+v)?+v:0;
const cor=(v,p)=>/^#[0-9a-f]{6}$/i.test(v)?v:p,val=(v,p)=>soEstrutura?p:n(v);
const textos=l=>soEstrutura?[]:itens(l).map(x=>({n:txt(x?.n),t:txt(x?.t,20000)}));
const sis=d.sis==="d20"?"as":d.sis==="soma"?"gather":Object.hasOwn(SIS,d.sis)?d.sis:"rk",faces=Math.floor(+d.dado);
const layout={};
for(const id in PADRAO){const p=d.layout?.[id];if(!Array.isArray(p)||p.length!==4)continue;
const x=Math.max(0,Math.min(9,n(p[0])));layout[id]=[x,Math.max(0,Math.min(2000,n(p[1]))),Math.max(3,Math.min(12-x,n(p[2]))),Math.max(0,Math.min(500,n(p[3])))]}
return {sis,dado:d.sis==="soma"?"6":d.dado==="F"?"F":faces>=2&&faces<=1000?String(faces):"20",formula:txt(d.formula||base.formula,200),
tema:d.tema==="claro"?"claro":"escuro",cor:cor(d.cor,base.cor),ordem:["az","bonus"].includes(d.ordem)?d.ordem:"padrao",
nivel:{n:txt(d.nivel?.n??"Nível"),v:soEstrutura?"":txt(d.nivel?.v)},
ident:itens("ident").map(x=>({n:txt(x?.n),t:soEstrutura?"":txt(x?.t,200)})),
attrs:itens("attrs").map(x=>({n:txt(x?.n),v:val(x?.v,sis==="as"?10:1)})),
bars:itens("bars").map(x=>({n:txt(x?.n),v:val(x?.v,10),m:val(x?.m,10),c:cor(x?.c,"#2e86c1")})),
defs:itens("defs").map(x=>({n:txt(x?.n),v:val(x?.v,0)})),
skills:itens("skills").map(x=>({n:txt(x?.n),a:txt(x?.a),b:val(x?.b,0),d:val(x?.d,0)})),
moedas:itens("moedas").map(x=>({n:txt(x?.n),v:val(x?.v,0),q:0})),
itens:soEstrutura?[]:itens("itens").map(x=>({n:txt(x?.n),q:n(x?.q),p:n(x?.p),t:txt(x?.t,2000)})),
armas:soEstrutura?[]:itens("armas").map(x=>({n:txt(x?.n),dano:txt(x?.dano,30),t:txt(x?.t,2000)})),
habs:textos("habs"),transf:textos("transf"),passivas:textos("passivas"),arvore:textos("arvore"),desc:soEstrutura?"":txt(d.desc,20000),
layout,ocultos:itens("ocultos").filter(id=>Object.hasOwn(PADRAO,id))};
}

// Modelos do site usam a chave de MODELOS; os do usuário usam "m:" + id
const doUsuario=v=>DB.modelos.find(m=>"m:"+m.id===v);
function pegarModelo(v){const m=doUsuario(v);return m?{nome:m.modelo||"Modelo sem nome",dados:limpaModelo(m)}:{nome:MODELOS[v].nome,dados:MODELOS[v].dados()}}
function opcoesModelo(sel){
const o=(v,t)=>`<option value="${esc(v)}" ${v===sel?"selected":""}>${esc(t)}</option>`;
return (DB.modelos.length?`<optgroup label="Meus modelos">${DB.modelos.map(m=>o("m:"+m.id,m.modelo||"Modelo sem nome")).join("")}</optgroup>`:"")+`<optgroup label="Modelos do site">${Object.entries(MODELOS).map(([k,m])=>o(k,m.nome)).join("")}</optgroup>`;
}
function nomeLivre(nome){
const usados=[...DB.modelos.map(m=>m.modelo),...Object.values(MODELOS).map(m=>m.nome)];
nome=txt(nome).trim()||"Modelo sem nome";let r=nome,i=2;while(usados.includes(r))r=`${nome} (${i++})`;return r;
}
function guardarModelo(nome,dados){const m=nova({...dados,modelo:nomeLivre(nome)});DB.modelos.push(m);save();return m}
function exportarModelo(nome,dados){
const u=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify({tipo:TIPO_MODELO,modelo:nome,...dados})],{type:"application/json"}));
u.href=url;u.download=nome.replace(/[\\/:*?"<>|]/g,"-")+".modelo.json";u.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function modelos(){
const resumo=d=>`${SIS[d.sis]||SIS.rk}, ${dn(d.dado||"20")}<br>${d.attrs.length} atributos, ${d.skills.length} perícias`;
const cartao=(v,nome,d,botoes)=>`<article class="card"><h2>${esc(nome)}</h2><p class="info">${resumo(d)}</p><div class="row">${bt("m-usar","Criar ficha",v,"grow")}${botoes}</div></article>`;
document.getElementById("app").innerHTML=`<header><button data-a="nav" data-v="personagens">← Voltar</button><h1 class="grow">Modelos</h1><label class="btn">Importar modelo <input type="file" id="impm" accept=".json" hidden></label>${bt("m-novo","+ Criar modelo")}</header>
<h2>Meus modelos</h2>`+(DB.modelos.length?`<div class="lista">${DB.modelos.map(m=>{const v="m:"+m.id;return cartao(v,m.modelo||"Modelo sem nome",m,bt("m-editar","Editar",v)+bt("m-exp","Exportar",v)+bt("m-copiar","Duplicar",v)+bt("m-apagar","Excluir",v))}).join("")}</div>`:`<p class="card vazio">Nenhum modelo seu ainda. Use “+ Criar modelo” ou importe o arquivo que alguém enviou.</p>`)+
`<h2 class="secao">Modelos do site</h2><div class="lista">${Object.entries(MODELOS).map(([k,m])=>cartao(k,m.nome,{...base,...m.dados()},bt("m-copiar","Personalizar",k))).join("")}</div>`;
}
function modeloClick(b){
const {a,i}=b.dataset,campo=id=>document.getElementById(id).value.trim();
const nomeado=()=>{const n=campo("mon");if(!n){document.getElementById("mon").focus();say("Dê um nome ao modelo.")}return n};
if(a==="m-novo"){modal(`<h2>Criar modelo</h2><p>Nome do modelo<input class="largo" id="mon" maxlength="60" placeholder="Nome do modelo"></p><p>Começar a partir de<select class="largo" id="mob">${opcoesModelo("livre")}</select></p>${bt("m-criar","Criar modelo","","on")}`);return document.getElementById("mon").focus()}
if(a==="m-criar"){const n=nomeado();if(!n)return;const m=guardarModelo(n,pegarModelo(campo("mob")).dados);janela.close();return abrir(m)}
if(a==="m-usar")return janelaFicha(null,i);
if(a==="m-editar")return abrir(doUsuario(i));
if(a==="m-copiar"){const o=pegarModelo(i),m=guardarModelo(o.nome,o.dados);return doUsuario(i)?modelos():abrir(m)}
if(a==="m-exp"){const o=i?pegarModelo(i):{nome:S.modelo||"Modelo sem nome",dados:limpaModelo(S)};return exportarModelo(o.nome,o.dados)}
if(a==="m-apagar"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Excluir mesmo?";return}const m=doUsuario(i);DB.modelos=DB.modelos.filter(x=>x!==m);save();return modelos()}
// a partir de uma ficha aberta
if(a==="m-daficha")return modal(`<h2>Usar esta ficha como modelo</h2><p class="dica">Vão os blocos, nomes, cores e o sistema de rolagem. Nome, foto, valores, itens e textos do personagem ficam de fora.</p><p>Nome do modelo<input class="largo" id="mon" maxlength="60" value="${esc(S.modelo||"")}" placeholder="Nome do modelo"></p><div class="row">${bt("m-salvar","Salvar em Modelos","","on")}${bt("m-expficha","Exportar arquivo")}</div>`);
if(a==="m-salvar"){const n=nomeado();if(!n)return;const m=guardarModelo(n,limpaModelo(S,true));janela.close();return say(`Modelo “${m.modelo}” salvo em Personagens, Modelos.`)}
if(a==="m-expficha"){const n=nomeado();if(!n)return;exportarModelo(n,limpaModelo(S,true));janela.close()}
}
document.addEventListener("change",async e=>{
const t=e.target,f=t.files?.[0];if(t.id!=="impm"||!f)return;
try{
const d=JSON.parse(await f.text()),puro=d?.tipo===TIPO_MODELO;
const m=guardarModelo(d?.modelo||f.name.replace(/(\.modelo)?\.json$/i,""),limpaModelo(d,!puro));
if(pagina==="modelos")modelos();
say(puro?`Modelo “${m.modelo}” importado.`:`O arquivo era uma ficha: importei só o modelo, como “${m.modelo}”.`);
}catch(x){t.value="";say("Arquivo inválido. Escolha um modelo ou uma ficha .json exportados por este site.")}
});
